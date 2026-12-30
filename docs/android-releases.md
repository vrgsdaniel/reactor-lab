# Stable Android releases

## Prepare once

Use GitHub environment **android-production** with deployment restricted to protected release tags matching `v*`. Require a maintainer review before signing. Protect tag creation and updates, review the workflow at the tagged commit, and keep production credentials out of repository secrets, PRs and Dev signing. Keep paid overages disabled.

For a new app only, generate a dedicated key on a trusted machine outside the repository. Preserve an encrypted offline backup of the keystore and its password. Android upgrades require the same certificate. If a production key already exists, use that identity and ensure its alias is `reactor-production`.

```sh
umask 077
keytool -genkeypair -storetype PKCS12 -keystore production.p12 -alias reactor-production -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Reactor Lab'
base64 < production.p12 | tr -d '\r\n' | gh secret set ANDROID_PRODUCTION_KEYSTORE --env android-production -R vrgsdaniel/reactor-lab
gh secret set ANDROID_PRODUCTION_PASSWORD --env android-production -R vrgsdaniel/reactor-lab
keytool -list -v -keystore production.p12 -alias reactor-production
```

Set the environment variable `ANDROID_PRODUCTION_CERT_SHA256` to the certificate SHA-256 fingerprint from keytool with colons removed. Compare it with the offline backup. Never share private keys in chat, logs or source control.

## Publish

1. Publish a stable GitHub Release from a reviewed commit on main. Use a tag such as `v1.2.3` with three integers from 0 to 999 and no leading zeros. Version codes are 2 + major × 1,000,000 + minor × 1,000 + patch. New releases must advance beyond every existing stable APK. Drafts, prereleases and tag pushes alone do not sign. Use releases that permit adding assets after publication.
2. Check the **Android stable release** run. Approve the protected environment only after checking the tag, revision and web checks. The signing job checks the production package, version and pinned certificate. The emulator checks a fresh install and, when an earlier APK exists, upgrades it without clearing its private storage. It also checks Dev data stays separate. The first release has no earlier APK to upgrade.
3. Download `Reactor-Lab-v1.2.3.apk` from the release assets. The asset remains with the release. One-day Actions artifacts are temporary. On a device, test fresh launch, then update an earlier production installation containing saved progress. Confirm About, saved progress after restart and the independent Dev installation. The emulator uses a private storage marker, which cannot validate app-specific migrations.
4. If checks or signing fail, no release asset is added. For quota errors, stop and wait for free capacity. Use **Re-run all jobs** manually on the original release event. Existing release APKs are never overwritten. For a code fix, publish a higher version.

PRs changing the release process rehearse the install sequence on a fresh emulator with two debug version codes. They cannot access the production environment or attach assets. Run `python3 .github/scripts/release-test.py` for local version policy tests.
