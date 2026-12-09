# code-cleanup

A skill for removing proven dead code, unused exports and unused dependencies, and simplifying implementation while preserving behavior. It audits system context before editing so that a local analyzer cannot silently erase a consumer, runtime registration or supported deployment path.

Each candidate needs its own removal evidence and verification recipe. Small batches keep failures attributable. Existing assertions and expected results stay intact, and unavailable consumers remain a coverage gap rather than becoming proof that code is unused.

## The shape

1. Audit the relevant `system-context`, source revisions, entry points, contracts and consumers.
2. Establish baseline checks and classify removal candidates with their evidence and limits.
3. Use `tdd` to establish behavior guards and show that they detect meaningful faults.
4. Remove or simplify one kind of change at a time. Review dependency manifests and lockfiles together.
5. Use `interrogate` for materially risky changes and `user-qa` for actual consumer and application workflows.
6. Check the report with `fact-check`, including retained candidates and unverified scope.

An unread private helper needs less work than a public export or dependency removal. The latter need consumer and packaging checks. A valid cleanup can leave analyzer findings unresolved.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The context-first cleanup procedure, fixed-test rule, verification integrations and reporting limits. |
| `references/reachability.md` | Removal evidence by candidate type, dynamic consumers, an initialization example and clean-install verification. |
| `references/evaluation.md` | Scenarios for checking decisions and behavior preservation rather than the presence of headings. |

## When it fires

"Clean up this codebase" · "prune dead code" · "remove unused exports" · "remove unused dependencies" · "simplify without regressions" · an analyzer report that needs verification · a module whose complexity can be reduced without changing its contract

## When it does not

A new feature, a bug fix, a public interface removal or a migration needs its own behavior decision. A smaller line count alone does not justify a rewrite. Unknown external consumers cannot be cleared by a local search, and missing workflow prerequisites cannot be replaced with a claim that the tests are green.

## Siblings

| Need | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| Business rules, entry points and platform contracts | [system-context](../system-context/) |
| Behavior guards that have been seen failing | [tdd](../tdd/) |
| Adversarial checks of a risky cleanup | [interrogate](../interrogate/) |
| Real user or package-consumer workflow evidence | [user-qa](../user-qa/) |
| Factual verification of the cleanup report | [fact-check](../fact-check/) |
| Test pruning as a separate coverage decision | [prune-tests](../prune-tests/) |
| Comment cleanup | [no-comments](../no-comments/) |
| Refactoring around explicit functional contracts | [functional-architecture](../functional-architecture/) |

## Credit

This workflow is written in this repository's own words. It combines the context and evidence discipline of `system-context`, caller-facing guards from `tdd`, executable challenges from `interrogate`, actual workflow checks from `user-qa` and claim verification from `fact-check`. It does not embed an analyzer or require a particular language, package manager, organization or hosting platform.
