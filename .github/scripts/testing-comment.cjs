const marker = "<!-- reactor-lab-testing ";
const upstream = "vrgsdaniel/reactor-lab";

module.exports = async function update({ github, context, env = process.env }) {
  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;
  if (!pr || owner + "/" + repo !== upstream || pr.head.repo?.full_name !== upstream) return;

  const issue = { owner, repo, issue_number: pr.number };
  const comments = await github.paginate(github.rest.issues.listComments, { ...issue, per_page: 100 });
  const previous = comments.find(c => c.user.login === "github-actions[bot]" && c.body.startsWith(marker));
  // The job lock serializes writes. Compare run, retry and phase in that order
  // because GitHub may schedule a late pending update after a result.
  const rank = [context.runNumber, Number(env.GITHUB_RUN_ATTEMPT), Number(env.PHASE)];
  const source = [context.runId, pr.head.sha, context.sha].join(":");
  let prior = new URLSearchParams();
  let url = env.WEB === "success" ? env.URL : "";
  let apk = env.ANDROID === "success" ? env.APK : "";
  if (previous) {
    const [order, priorSource, saved] = previous.body.slice(marker.length).split(" ");
    const old = order.split(".").map(Number);
    const difference = rank.map((value, i) => value - old[i]).find(Boolean);
    if (difference < 0 || (!difference && rank[2] !== 1)) return;
    // A partial retry omits the other platform from needs. Explicit failures
    // and skips must still replace that platform's link.
    if (source === priorSource && rank[0] === old[0]) {
      prior = new URLSearchParams(saved);
    }
  }

  const run = `${env.GITHUB_SERVER_URL}/${upstream}/actions/runs/${context.runId}`;
  const status = result => ({ success: "Passed", failure: "Failed", skipped: "Skipped", cancelled: "Cancelled" })[result] || "Pending";
  let web = env.DEPLOY === "failure" ? "Deployment failed" : status(env.WEB);
  let android = status(env.ANDROID);
  if (env.PACKAGE === "failure") android = "Build failed";
  else if (env.UPGRADE === "failure") android = "Upgrade test failed";
  const check = env.CHECK || prior.get("check") || "";
  if (!env.WEB && !env.DEPLOY) {
    url = prior.get("url");
    web = prior.get("web") || web;
  }
  if (!env.ANDROID && !env.PACKAGE && !env.UPGRADE) {
    apk = prior.get("apk");
    android = prior.get("android") || android;
  }
  if (!/^https:\/\/[a-z0-9-]+\.reactor-lab\.pages\.dev\/?$/.test(url)) url = "";
  if (url) {
    web = `[Open preview](${url})`;
  }
  if (!/^\d+$/.test(apk)) apk = "";
  if (apk) {
    try {
      const { data } = await github.rest.actions.getArtifact({ owner, repo, artifact_id: Number(apk) });
      if (data.expired || data.workflow_run?.id !== context.runId) {
        android = data.expired ? "Expired" : "Unavailable";
        apk = "";
      } else {
        android = `[Download APK ZIP](${run}/artifacts/${data.id}) · expires ${data.expires_at.replace("T", " ").replace("Z", " UTC")}`;
      }
    } catch (error) {
      if (error.status !== 404) throw error;
      android = "Unavailable";
      apk = "";
    }
  }
  const { data: current } = await github.rest.pulls.get({ owner, repo, pull_number: pr.number });
  if (current.state !== "open" || current.head.sha !== pr.head.sha) return;
  // Persist only validated link inputs and unlinked statuses, never the job environment.
  const saved = new URLSearchParams({ check, url, apk, web: url ? "" : web, android: apk ? "" : android });
  const body = [
    `${marker}${rank.join(".")} ${source} ${saved} -->`,
    "### Test Reactor Lab",
    `PR commit \`${pr.head.sha.slice(0, 12)}\` · tested merge \`${context.sha.slice(0, 12)}\` · [Build ${context.runNumber}](${run}) — ${status(check)}`,
    "",
    `- **Web** — ${web}`,
    `- **Android Dev** — ${android}`,
    "",
    "Sign in to GitHub to download the ZIP, then extract it and open the APK on Android."
  ].join("\n");
  if (previous) return github.rest.issues.updateComment({ owner, repo, comment_id: previous.id, body });
  return github.rest.issues.createComment({ ...issue, body });
};
