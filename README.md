# Reactor Lab

An interactive educational app for learning about civilian nuclear reactors, their principles, history, and safety.

This repository is the starting point for the project.

## Codex skills

The maintained Matt Pocock engineering and productivity skills are installed in `.agents/skills/` for Codex Cloud. See [the skill notes](.agents/skills/README.md) for setup and updates.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` for local development.

Run `npm run build` for type checking and production assets, then `npm test` for Vitest. Install Chromium with `npx playwright install chromium` and run `npm run e2e` against the built app. Set `CHROMIUM_PATH` to use an existing browser executable.

Run `npm run sync` to build and copy the app into both Capacitor projects. Use `npx cap open android` with Android Studio or `npx cap open ios` on macOS with Xcode.
