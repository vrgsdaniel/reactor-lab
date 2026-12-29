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
  if (previous) {
    const old = previous.body.slice(marker.length).split(" ")[0].split(".").map(Number);
    const difference = rank.map((value, i) => value - old[i]).find(Boolean);
    if (!difference || difference < 0) return;
  }

  const run = `${env.GITHUB_SERVER_URL}/${upstream}/actions/runs/${context.runId}`;
  const status = result => ({ success: "Passed", failure: "Failed", skipped: "Skipped", cancelled: "Cancelled" })[result] || "Pending";
  let web = env.DEPLOY === "failure" ? "Deployment failed" : status(env.WEB);
  let android = status(env.ANDROID);
  if (env.PACKAGE === "failure") android = "Build failed";
  else if (env.UPGRADE === "failure") android = "Upgrade test failed";
  if (env.WEB === "success" && /^https:\/\/[a-z0-9-]+\.reactor-lab\.pages\.dev\/?$/.test(env.URL)) {
    web = `[Open preview](${env.URL})`;
  }
  if (env.ANDROID === "success" && env.APK) {
    const { data } = await github.rest.actions.getArtifact({ owner, repo, artifact_id: Number(env.APK) });
    android = data.expired ? "Expired" :
      `[Download APK ZIP](${run}/artifacts/${data.id}) · expires ${data.expires_at.replace("T", " ").replace("Z", " UTC")}`;
  }
  const { data: current } = await github.rest.pulls.get({ owner, repo, pull_number: pr.number });
  if (current.state !== "open" || current.head.sha !== pr.head.sha) return;
  const body = [
    `${marker}${rank.join(".")} -->`,
    "### Test Reactor Lab",
    `PR commit \`${pr.head.sha.slice(0, 12)}\` · tested merge \`${context.sha.slice(0, 12)}\` · [Build ${context.runNumber}](${run}) — ${status(env.CHECK)}`,
    "",
    `- **Web** — ${web}`,
    `- **Android Dev** — ${android}`,
    "",
    "Sign in to GitHub to download the ZIP, then extract it and open the APK on Android."
  ].join("\n");
  if (previous) return github.rest.issues.updateComment({ owner, repo, comment_id: previous.id, body });
  return github.rest.issues.createComment({ ...issue, body });
};
