---
name: take-task
description: Take an implementation task in Reactor Lab, including plain-language feature and bug requests. Coordinate local review and open a PR when clean.
---

## Prepare once

Read AGENTS.md and [the merge policy](../../../docs/agents/review.md). Start a
dedicated branch from freshly fetched origin/main in a clean checkout. Record
its starting SHA as BASE. Resolve the issue and spec per the tracker guide.
For a direct request, save the request and agreed acceptance criteria as a
temporary spec outside the checkout and pass its path to review.

Run [`$implement`](../implement/SKILL.md) locally. Supply BASE and the spec
up front. Reserve all pushes and PR operations for this wrapper. Apply the
following protocol **at** its automatic `$code-review` call (round 1).
Pause before committing fixes until all three reports arrive. If skill tools
are absent, read and execute the linked instructions directly.

## Review at most twice

1. Test the candidate, including the full suite and the actual affected entry
   point (for example launch the built app and navigate to the changed lesson).
   Record commands, outcomes and limitations. Require committed changes, a
   clean `git status --porcelain` and a nonempty diff. Record HEAD as H.
   Freeze the checkout throughout review.
2. Run [`$code-review`](../code-review/SKILL.md) once against BASE for its
   parallel Standards and Spec agents. Separately run
   [`$ponytail-review`](../ponytail-review/SKILL.md) in a third agent on
   `git diff BASE...H` and connected code. Use full SHA values. Give each
   reviewer a fresh, separate, read-only context without implementation history
   from chat or peer verdicts. Require each report to identify BASE and H.
   Keep the two-axis report and Ponytail verdict separate.
3. Check HEAD and cleanliness again. Missing, skipped, stale or unavailable
   independent review blocks publication. Never substitute self-review.
   Resolve concrete findings and test failures. Record evidence for dismissals
   and optional deferrals. Never trade spec, security, accessibility, error
   handling or necessary tests for simplicity.
4. If blocked after round 1, commit fixes locally and repeat from step 1 with
   fresh reviewers on the full diff, same BASE. Do not restart `$implement`.
   Any edit invalidates all verdicts. After round 2, or earlier if independent
   review is impossible, **stop before push** if anything remains blocked,
   including a fix needing review. Give Daniel BASE, reviewed and current SHAs,
   reports, failed or missing checks and remaining work. Ask him to choose
   **continue another loop**, **stop**, or **steer**. Wait for his decision.

## Publish only a clean result

Require passing tests, three complete reviews with no outstanding blockers on
the same H, and a still-clean checkout at H. Before any remote write, honor
the request's publication limits. For local-only work, stop here and report
locally. Otherwise push H to the task branch and verify its remote SHA.
If PR creation is allowed, open one PR against main.
Include BASE, H, round count, separate verdicts,
test evidence, decisions and residual risks. Follow the merge policy for
Cloud and Actions. Leave the PR open for Daniel.
