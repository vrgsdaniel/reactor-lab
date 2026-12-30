# Reviewing Reactor Lab changes

After [local review](../../.agents/skills/take-task/SKILL.md), Daniel checks
both Codex Cloud and GitHub Actions on the latest PR revision before merging.

## Daniel's setup

1. [Connect GitHub to Codex](https://learn.chatgpt.com/docs/third-party/github)
   with access to `vrgsdaniel/reactor-lab`. With push or admin access, select
   the repository in [Code review settings](https://chatgpt.com/settings/code-review).
   Enable **Automatic review** under **Review code** for all PRs. Under
   **Personal preferences**, enable **Automatic review** and set **Review trigger**
   to cover opening a PR and every new push. Use Daniel's included subscription
   allowance only. Keep ChatGPT auth.json and API credentials out of CI.
2. Observe a real PR at creation and again after a new commit. Match the
   provider's review activity and findings to each SHA. Check how it handles
   forks and clean results. Confirm [Code Review Rules](../../AGENTS.md#code-review-rules)
   apply. If evidence is missing, request `@codex review` on the current
   revision or wait for allowance to reset. Hold merge until verified.
   Resolve blockers and repeat verification after changes.
3. Inspect the actual check runs, provider and review state before changing
   protection. A comment, reaction or silence cannot establish a passing check
   or formal approval. Never parse comments or manufacture approvals. Keep
   Cloud as a manual merge gate unless a reliable native status is verified.

## GitHub Actions

In the main branch ruleset require PRs, **Require status checks to pass** and
**Require branches to be up to date before merging**. Select the observed
GitHub Actions `check` job from [App checks](../../.github/workflows/check.yml).
Verify the current PR merge build passed, since a branch push also runs checks.
Recheck after updating from main.

- For trusted same-repository PRs, also require successful `preview`,
  `verify-preview`, `android-identity`, `build-dev` and `sign-dev` in the
  PR run before merging. Daniel checks these manually where conditional.
  Investigate skipped or missing results. See [Pages](../pages-previews.md)
  and [Android testing](../android-testing.md).
- For forks and Dependabot, inspect changes before authorizing checks.
  Require the unprivileged build and tests. Conditional jobs can skip, so
  never use their skipped status as evidence of testing or require them
  globally. Never expose secrets or run untrusted code with elevated rights.
  If privileged validation is needed, first audit the full change including
  workflows and build scripts, then validate a trusted maintainer revision
  through the complete PR process.
