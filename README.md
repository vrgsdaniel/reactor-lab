# Reactor Lab

An interactive educational app for learning about civilian nuclear reactors, their principles, history, and safety.

This repository is the starting point for the project.

## Codex skills

The maintained Matt Pocock engineering and productivity skills are installed in `.agents/skills/` for Codex Cloud. See [the skill notes](.agents/skills/README.md) for setup and updates.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` for local development.

Run `npm run build` for type checking and production assets, then `npm test` for Vitest. Install Chromium with `npx playwright install chromium` and run `npm run e2e` against the built app. Set `CHROMIUM_PATH` to use an existing browser executable.

Run `npm run sync` to build and copy the app into both Capacitor projects. Use `npx cap open android` with Android Studio or `npx cap open ios` on macOS with Xcode.

### Android builds

From a Git checkout with JDK 21 and Android SDK 36, run `npm run build && npx cap sync android`. In Android Studio select `devDebug` or `productionDebug` in Build Variants. To install both on a clean test device, run `./gradlew :app:installDevDebug :app:installProductionDebug` from `android`. Use a test device without an existing release installation to avoid signing conflicts.

Reactor Lab Dev uses `com.vrgsdaniel.reactorlab.dev` across all branches. Its launcher icon has coral DEV lettering. Look for DEV in the header and open About for the build number and Git revision. Production keeps `com.vrgsdaniel.reactorlab` and separate app data.

The Android identity CI job builds both debug variants and their tests after web checks pass. On a fresh emulator it installs both, writes different values at the same WebView storage key, then restarts each app and reads back its own value. To repeat on a clean emulator, run `./gradlew :app:assembleDebug :app:assembleDevDebugAndroidTest :app:assembleProductionDebugAndroidTest && bash test-identity.sh` from `android` after sync. These debug builds are for verification only.

See [Android testing](docs/android-testing.md) for signed Dev downloads, signing setup and upgrades.
