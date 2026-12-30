# Pull request previews

Use Cloudflare Pages **Direct Upload** in the existing account. Create a separate static project named `reactor-lab` with production branch `main` using `npx wrangler pages project create reactor-lab --production-branch main` once from an authenticated terminal. Confirm the assigned domain is `reactor-lab.pages.dev` (adjust the workflow URL check if Cloudflare assigns a suffix). Keep Git integration disabled and leave Capple unchanged.

In GitHub → Settings → Secrets and variables → Actions, set repository secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Use a dedicated token with Pages Edit scoped to the selected account. This permission can affect other Pages projects in that account. Limit branch write access to trusted maintainers. Forks and Dependabot run checks only.

## Test a PR

1. Open App checks for the PR. Confirm the build, unit tests and local Playwright pass before the preview job starts. A failed check must skip both preview jobs.
2. Open the public link in the run summary on desktop and Android Chrome. Navigate to Library, reload and check it stays selected. CI repeats navigation and launch checks in desktop and touch Chromium. A physical phone check remains manual.
3. Push a revision. Verify the previous in-progress run cancels and use the new summary link. Each deployment uses the checked merge revision and a PR-specific preview branch. Keep sensitive data out of public previews.

If a free quota is exhausted, stop and wait for capacity to return. Keep paid usage disabled and spending limits at zero. Use **Re-run all jobs** on the latest revision to rebuild and recheck, including when the one-day site artifact has expired. The workflow never changes plans or retries uploads automatically.

## Production

A push to `main` publishes the checked web artifact to [Reactor Lab](https://reactor-lab.pages.dev). PRs only publish to their preview branches. Production deployments queue separately. Each checks the current main commit after acquiring the lock, so retrying an old run cannot roll the site back.

The deployment lock stays held until both browser checks finish. The production job compares the live page with the checked HTML, then Playwright tests the stable URL in desktop Chromium and Pixel 5 emulation. For a physical check, open the stable link in Android Chrome, navigate to Library, reload and confirm Library stays selected.

A failed build, unit test or local browser check prevents deployment. If upload fails, inspect the Pages error and retry **all jobs** for the latest main commit once capacity is available. If live verification fails after upload, the site may already have changed. Check the Pages production branch and domain before retrying. To revert an app change, merge a revert PR through the same checks.

## PR testing comment

On trusted PRs, GitHub Actions maintains one **Test Reactor Lab** comment. Each push resets both links. The first platform to finish reports independently, then the final update includes both results. Use the build link for logs. The Android download requires GitHub sign-in and expires at the UTC time shown.

Workflow writers queue per PR. A hidden marker orders updates by run number, attempt and phase (pending, first result, final). A partial retry retains published links only for the same run, PR head and tested merge. The bot rechecks APK availability and checks the current PR head again before writing. Run `node --test .github/scripts/testing-comment.test.cjs` to exercise out-of-order results, retries and forks.
