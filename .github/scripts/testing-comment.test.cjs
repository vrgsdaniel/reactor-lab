const test = require("node:test");
const assert = require("node:assert/strict");
const update = require("./testing-comment.cjs");

function fixture() {
  const comments = [];
  const head = { sha: "abc", repo: { full_name: "vrgsdaniel/reactor-lab" } };
  const context = {
    repo: { owner: "vrgsdaniel", repo: "reactor-lab" },
    payload: { pull_request: { number: 12, head } },
    sha: "merge", runId: 55, runNumber: 8,
  };
  const github = {
    paginate: async () => comments,
    rest: {
      issues: {
        createComment: ({body}) => comments.push({ user: { login: "github-actions[bot]" }, id: 1, body }),
        updateComment: ({comment_id, body}) => {
          assert.equal(comment_id, 1);
          comments[0].body = body;
        },
      },
      pulls: { get: async () => ({ data: { state: "open", head: {sha: "abc"} } }) },
      actions: { getArtifact: async () => ({ data: { id: 42, expires_at: "2030-01-01T10:00:00Z" } }) },
    },
  };
  const post = (phase, fields = {}) => update({ context, github, env: {
    GITHUB_SERVER_URL: "https://github.com", GITHUB_RUN_ATTEMPT: 1, PHASE: phase, ...fields,
  } });
  return { comments, context, post, head };
}

test("replace old links and reject stale phases, attempts and runs", async () => {
  const {comments, context, post} = fixture();
  await post(0);
  await post(2, { WEB: "failure", ANDROID: "success", APK: "42" });
  assert.match(comments[0].body, /Web\*\* — Failed/);
  assert.match(comments[0].body, /artifacts\/42.*2030-01-01/);
  await post(0, { GITHUB_RUN_ATTEMPT: 2 });
  await post(2, { ANDROID: "success", APK: "42" });
  assert.doesNotMatch(comments[0].body, /artifacts/);
  context.runNumber++;
  await post(1, { WEB: "success", URL: "https://abc.reactor-lab.pages.dev" });
  await post(0);
  context.runNumber--;
  await post(2, { GITHUB_RUN_ATTEMPT: 3 });
  assert.match(comments[0].body, /Open preview/);
  context.runNumber += 2;
  await post(0);
  assert.doesNotMatch(comments[0].body, /pages.dev/);
  assert.equal(comments.length, 1);
});

test("ignore fork PRs and superseded heads", async () => {
  const {comments, head, post} = fixture();
  head.repo.full_name = "fork/reactor-lab";
  await post(0);
  head.repo.full_name = "vrgsdaniel/reactor-lab";
  head.sha = "obsolete";
  await post(2);
  assert.equal(comments.length, 0);
});

test("show upstream failures even when dependent jobs skipped", async () => {
  const {comments, post} = fixture();
  await post(2, { DEPLOY: "failure", WEB: "skipped", UPGRADE: "failure", ANDROID: "skipped" });
  assert.match(comments[0].body, /Deployment failed/);
  assert.match(comments[0].body, /Upgrade test failed/);
});

test("the first finished platform posts immediately, and the final result covers both", async () => {
  const {comments, post} = fixture();
  const apk = { ANDROID: "success", APK: "42" };
  const web = { WEB: "success", URL: "https://abc.reactor-lab.pages.dev" };
  await post(1, apk);
  assert.match(comments[0].body, /Web\*\* — Pending/);
  await post(1, web);
  assert.match(comments[0].body, /Download APK ZIP/);
  await post(2, {...web, ...apk});
  assert.match(comments[0].body, /Open preview/);
  assert.match(comments[0].body, /Download APK ZIP/);
});
