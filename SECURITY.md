# Security policy

## Report privately

If GitHub offers **Report a vulnerability** in this repository’s Security tab, use it. Otherwise ask a maintainer for a private channel. If you need to open a public issue, request only a way to get in touch. Never post vulnerability details publicly.

In private, include the affected version or commit, platform, impact and minimal steps to reproduce with synthetic data. Omit credentials and personal information.

## Scope and support

Report issues in the current Reactor Lab app, its builds and distribution workflows. Include whether the issue still occurs on the latest version if you can check safely. There is no guaranteed backport or response schedule.

[Reactor Lab](docs/learning-design.md) teaches physics through simplified models. Never use it to guide reactor operation or safety decisions. Keep learner progress local and out of logs, reports and public previews. Use test profiles when checking upgrades.

## Builds and distribution

- Treat PR code, workflows and artifacts as untrusted until reviewed. Give checks only the permissions they need. Keep secrets and deployment or signing access away from untrusted builds. Never put personal authentication files or personal tokens in CI.
- Deploy checked artifacts to separate [Pages preview branches](docs/pages-previews.md). Reserve production deployment for the current main revision.
- Keep [Android Dev](docs/android-testing.md) and [Production](docs/android-releases.md) app data and signing keys separate. Isolate signing from builds, verify package and certificate identity, and reserve production credentials for reviewed releases in the protected signing environment.
