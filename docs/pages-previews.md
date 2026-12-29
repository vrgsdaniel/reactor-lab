# Pull request previews

Use Cloudflare Pages **Direct Upload** in the existing account. Create a separate static project named `reactor-lab` with production branch `main` using `npx wrangler pages project create reactor-lab --production-branch main` once from an authenticated terminal. Confirm the assigned domain is `reactor-lab.pages.dev` (adjust the workflow URL check if Cloudflare assigns a suffix). Keep Git integration disabled and leave Capple unchanged.

In GitHub → Settings → Secrets and variables → Actions, set repository secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. Use a dedicated token with Pages Edit scoped to the selected account. This permission can affect other Pages projects in that account. Limit branch write access to trusted maintainers. Forks and Dependabot run checks only.

## Test a PR

1. Open App checks for the PR. Confirm the build, unit tests and local Playwright pass before the preview job starts. A failed check must skip both preview jobs.
2. Open the public link in the run summary on desktop and Android Chrome. Navigate to Library, reload and check it stays selected. CI repeats navigation and launch checks in desktop and touch Chromium. A physical phone check remains manual.
3. Push a revision. Verify the previous in-progress run cancels and use the new summary link. Each deployment uses the checked merge revision and a PR-specific preview branch. Keep sensitive data out of public previews.

If a free quota is exhausted, stop and wait for capacity to return. Keep paid usage disabled and spending limits at zero. Use **Re-run all jobs** on the latest revision to rebuild and recheck, including when the one-day site artifact has expired. The workflow never changes plans or retries uploads automatically.
