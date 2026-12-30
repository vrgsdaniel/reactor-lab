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
  const current = { sha: head.sha };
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
      pulls: { get: async () => ({ data: { state: "open", head: {sha: current.sha} } }) },
      actions: { getArtifact: async () => ({ data: { id: 42, workflow_run: { id: 55 }, expires_at: "2030-01-01T10:00:00Z" } }) },
    },
  };
  const post = (phase, fields = {}) => update({ context, github, env: {
    GITHUB_SERVER_URL: "https://github.com", GITHUB_RUN_ATTEMPT: 1, PHASE: phase, ...fields,
  } });
  return { comments, context, post, head, current, github };
}

test("replace old links and reject stale phases, attempts and runs", async () => {
  const {comments, context, post} = fixture();
  await post(0);
  await post(2, { WEB: "failure", ANDROID: "success", APK: "42" });
  assert.match(comments[0].body, /Web\*\* — Failed/);
  assert.match(comments[0].body, /artifacts\/42.*2030-01-01/);
  await post(0, { GITHUB_RUN_ATTEMPT: 2 });
  await post(2, { ANDROID: "failure" });
  assert.match(comments[0].body, /artifacts\/42/);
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
  assert.match(comments[0].body, /Open preview/);
  assert.match(comments[0].body, /Download APK ZIP/);
  await post(2, {...web, ...apk});
  assert.match(comments[0].body, /Open preview/);
  assert.match(comments[0].body, /Download APK ZIP/);
});

test("partial retries retain only links from the same checked run", async () => {
  const {comments, context, post} = fixture();
  const web = { WEB: "success", URL: "https://abc.reactor-lab.pages.dev" };
  const apk = { ANDROID: "success", APK: "42" };
  await post(2, {...web, ...apk});
  await post(1, {...web, GITHUB_RUN_ATTEMPT: 2});
  assert.match(comments[0].body, /Download APK ZIP/);
  await post(1, {...apk, GITHUB_RUN_ATTEMPT: 3});
  assert.match(comments[0].body, /Open preview/);
  await post(1, {WEB: "failure", GITHUB_RUN_ATTEMPT: 4});
  assert.doesNotMatch(comments[0].body, /pages.dev/);
  assert.match(comments[0].body, /Download APK ZIP/);
  context.runNumber++;
  context.runId++;
  await post(1, web);
  assert.match(comments[0].body, /Open preview/);
  assert.doesNotMatch(comments[0].body, /artifacts/);
  assert.equal(comments.length, 1);
});

test("do not reuse links across heads, checked merges or source runs", async () => {
  for (const change of ["head", "merge", "run"]) {
    const {comments, context, post, head, current} = fixture();
    await post(2, { WEB: "success", URL: "https://abc.reactor-lab.pages.dev" });
    if (change === "head") current.sha = head.sha = "new";
    if (change === "merge") context.sha = "new";
    if (change === "run") context.runId++;
    await post(1, {ANDROID: "failure", GITHUB_RUN_ATTEMPT: 2});
    assert.doesNotMatch(comments[0].body, /pages.dev/);
  }
});

test("a deleted APK does not prevent publishing a retried preview", async () => {
  const {comments, github, post} = fixture();
  await post(2, {ANDROID: "success", APK: "42"});
  github.rest.actions.getArtifact = async () => { throw {status: 404}; };
  await post(1, {WEB: "success", URL: "https://abc.reactor-lab.pages.dev", GITHUB_RUN_ATTEMPT: 2});
  assert.match(comments[0].body, /Open preview/);
  assert.doesNotMatch(comments[0].body, /artifacts/);
});

test("comment retries keep completed build and failure statuses for omitted jobs", async () => {
  const {comments, post} = fixture();
  await post(2, {CHECK: "success", WEB: "failure", UPGRADE: "failure", ANDROID: "skipped"});
  await post(0, {GITHUB_RUN_ATTEMPT: 2});
  assert.match(comments[0].body, /Build 8.*Passed/);
  assert.match(comments[0].body, /Web\*\* — Failed/);
  await post(1, {GITHUB_RUN_ATTEMPT: 3, WEB: "success", URL: "https://abc.reactor-lab.pages.dev"});
  assert.match(comments[0].body, /Upgrade test failed/);
});
