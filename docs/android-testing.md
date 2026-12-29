# Reactor Lab Dev on Android

## Install or update

1. Sign in to GitHub. Open **Actions → App checks** for a trusted PR or main. Check the revision and the green sign-dev job.
2. Follow the **Download Reactor Lab Dev** summary link or download the **Reactor-Lab-Dev** artifact. Ignore the unsigned intermediate and web artifacts. Downloads expire after 7 days for PRs and 14 days for main.
3. Extract the ZIP. Open the APK on Android and allow installation from the file manager if prompted. Revoke that permission afterwards.
4. Choose **Update** if already installed. Check the coral DEV icon, header badge and About build number and commit. Production stays separate. All Dev builds share data.

For a real-device upgrade check, install a main build, save progress, then install a newer PR build and confirm the progress remains after restarting. CI also updates a base-branch debug installation on an emulator and checks WebView storage. Debug builds use a different key. Use a clean test device for previews if a local debug build is installed. Uninstalling clears data.

## One-time setup for a maintainer

Use a trusted local checkout with Bash, JDK 21, OpenSSL and GitHub CLI signed in with permission to manage repository secrets. Run:

```sh
bash android/setup-dev-key.sh
```

The script generates a dedicated PKCS12 key (alias `reactor-dev`) and stores its base64 encoding in `ANDROID_DEV_KEYSTORE` and password in `ANDROID_DEV_PASSWORD` in GitHub Actions. Keep an encrypted backup of both files in `~/.reactor-lab-signing`. Never commit, paste into chat or replace the key. Losing it prevents in-place updates. Only give repository write access to trusted maintainers. Keep production credentials in a separate protected release environment.

## Rebuild and retry

Every new **App checks** run uses its workflow run number as the Dev version code across PRs and main. Keep the workflow identity stable. Retries reuse that code. Android rejects downgrades. To revisit an older revision, create a trusted branch at that commit and start a fresh run via **Actions → App checks → Run workflow** on that branch. The workflow must exist on main and the selected branch. For older code predating Dev delivery, restore the desired app changes on a current branch and open a PR.

Failed build, unit or Playwright checks block APK generation. PR signing also requires a passing Android upgrade test. Forks and Dependabot run checks only. Signing runs separately from project code. A missing key or failed signature verification stops publication. Use standard GitHub-hosted Linux runners and keep paid usage disabled. On a quota error, wait for capacity to return and select **Re-run all jobs** manually. This also regenerates one-day intermediate artifacts. Never enable paid overages to retry.

If a secret upload is interrupted, keep the same local backup. To restore a missing secret from that backup, use only the corresponding command below on a trusted machine. Confirm the backup belongs to this project before restoring.

```sh
gh secret set ANDROID_DEV_PASSWORD -R vrgsdaniel/reactor-lab < ~/.reactor-lab-signing/password
base64 < ~/.reactor-lab-signing/dev.p12 | tr -d '\r\n' | gh secret set ANDROID_DEV_KEYSTORE -R vrgsdaniel/reactor-lab
```
