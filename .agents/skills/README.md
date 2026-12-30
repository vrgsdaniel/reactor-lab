# Repository skills

This directory contains 27 skills from the published engineering and productivity suite of [Matt Pocock's skills](https://github.com/mattpocock/skills), installed as project-local Codex skills using the Skills CLI. Each folder includes its original supporting files. See `LICENSE.mattpocock` for the upstream MIT license, and `../../skills-lock.json` for the exact upstream revision and hashes.

Start a new Codex Cloud task in this repository and invoke `$setup-matt-pocock-skills` to configure the workflows; use the other skills by name as needed. Review third-party instructions and scripts before executing them. Update with `npx skills@latest update --project` and review the diff before committing.

## Local additions

Reactor Lab owns [`$take-task`](take-task/SKILL.md). Keep it separate from suite updates.
We manually vendored only the reviewed [Ponytail review Markdown](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail-review/SKILL.md)
under [MIT](LICENSE.ponytail). To update, inspect the new pinned file and license, compare the raw file byte for byte with the local copy and update the link. No installer is needed.
