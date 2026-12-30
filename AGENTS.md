## Agent skills

For app changes, apply the [review rules for `src/`](src/AGENTS.md). Follow the [security policy](SECURITY.md) throughout the repository.

### Issue tracker

Issues and specs are tracked in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

This repository uses a single-context layout. See `docs/agents/domain.md`.

### Implementation requests

When Daniel asks you to take or implement a task, including plain language like
“fix the lesson restart button” or a direct `$implement` request, start with
[`$take-task`](.agents/skills/take-task/SKILL.md). Apply it once at the outermost
level. Planning, questions and review-only requests stay read-only unless otherwise requested.

## Code Review Rules

- Flag concrete regressions against the requested behavior, including broken first launch, navigation, keyboard or touch access and missing failure handling. Look for tests through the affected user path.
- Flag secret exposure, untrusted builds gaining deployment access, loss of Dev and Production data isolation or signing without required identity checks.
- Cite the affected lines, a reproducible failure and the smallest safe fix. Reviewers report only. Leave merge and settings to Daniel.
