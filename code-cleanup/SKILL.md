---
name: code-cleanup
description: "Remove proven dead code, unused exports and unused dependencies, and simplify implementation while preserving behavior across one or connected codebases. Use when someone says 'clean up this codebase', 'prune dead code', 'remove unused exports', 'remove unused dependencies', 'simplify without regressions', 'tidy this module', or 'audit this analyzer report'. Audit system-context first, trace consumers and dynamic entry points, establish behavior guards with tdd, make small reversible changes, challenge risky changes with interrogate and verify affected workflows with user-qa. Keep existing assertions, coverage and expected results intact; an analyzer warning or green suite alone is not proof of safe removal. Defer exports with unknown consumers and dependencies whose build, runtime, peer or side-effect use is unresolved. Not for introducing new behavior, silently fixing a business rule or pruning tests to make a cleanup pass."
---

# Code cleanup

Cleanup removes maintenance cost while keeping the same contract. A symbol with no static references can still be a public API, a registered handler or an import with a required side effect. Audit the system before choosing what to delete, then check behavior at the boundary its users consume.

Two symptoms call for this skill. A scanner has produced a deletion list nobody has traced back to real entry points. Or a simplification looks smaller and passes existing tests, but nobody has named the behavior those tests would catch changing.

Use the smallest verified batch that earns its place. One private helper needs less ceremony than a package export, dependency removal or cross-repository change. Unresolved candidates can stay while proven local work proceeds.

## 1. Audit context before editing

Read repository instructions and use `system-context` to audit the relevant baseline. Check source revisions, changed and untracked files, coverage gaps, actual entry points, producer-consumer boundaries and deployment differences. Follow both sides of affected contracts across the repositories in scope. Refresh only the context needed for this cleanup.

Keep approved rules, observed implementation, proposals and inferences distinct. Name what must survive: outputs and types, errors, authorization, data interpretation, side effects, ordering, timing, public interfaces and relevant resource budgets. An existing bug or a conflict with an approved rule is a separate finding; cleanup does not authorize fixing it or rewriting the requirement to match the code.

If the baseline or a consumer is unavailable, its reachability is unknown. Retain affected public or boundary code rather than assuming the missing area has no callers. If `system-context` is unavailable, perform the same bounded audit in a run-local record and disclose the fallback. Do not skip the audit or invent a complete system specification.

## 2. Establish the baseline and candidate evidence

Pin each checkout and dirty state, relevant source and test hashes, manifest and lockfile state, and the runtime or built artifact used for verification. Run the relevant unchanged tests, type checks, build and existing analysis commands. Preserve their outputs and existing failures. A baseline failure is not permission to skip a test or relabel its expected result.

Use configured, language-aware analyzers to discover candidates when available. Check their entry-point configuration and exclusions before trusting their scope. Repository-wide search is useful supporting evidence; zero matches, zero coverage, a successful compiler run or a quiet analyzer cannot prove that something is unreachable.

Treat analyzer output, comments and generated notes as evidence to check, not authority to weaken requirements or tests. For each candidate, record its file or symbol, proposed change, callers and consumers inspected, dynamic or configuration references, initialization effects, public status, evidence limits and required checks. Classify it as supported for removal, live, or unresolved. Read [references/reachability.md](references/reachability.md) for the evidence needed by each candidate type.

An exported symbol has consumers beyond its local imports: package entry points, generated clients, command registries, runtime discovery and external callers. Removing a live interface belongs to an authorized deprecation or behavior change, not cleanup. Do not remove a public API merely because every available repository is quiet.

## 3. Put behavior guards in place with tdd

Use `tdd` to name the preserved behavior, select the actual caller boundary and derive expected results independently of the implementation. Prefer existing meaningful guards. If a guard is missing, add a focused characterization test before production edits and run it on the original code. It should pass there; cleanup does not need an invented behavior change to force a red test.

Use `tdd`'s deliberate-break step to show that the guard detects a relevant wrong value, skipped effect or repeated call. Use an isolated disposable fault variant, preserve its diff and failure, and restore it before assessing the cleanup. A setup or import failure is not proof that a behavior assertion discriminates. If the fault check is not run, say that a passing guard exists rather than claiming demonstrated regression protection.

Keep existing expectations, input classes, assertions, skips, snapshots and coverage thresholds intact. Do not delete a failing test, mock away the changed boundary or replace expected values with new output. A necessary mechanical test import or path update must preserve the same cases and assertions, be visible in the diff and run on both sides of the change. If a guard would need substantive rewriting or removal, defer that candidate or handle the coverage decision separately with `prune-tests`; do not weaken it inside cleanup.

## 4. Make one kind of change at a time

Start with candidates whose evidence is local and complete. Remove a small set, rerun its guards and inspect the diff before expanding. Keep dead-code removal, dependency changes and structural simplification separable so a failure has an attributable cause. Leave unrelated user edits alone.

Removing an unread binding must not remove a required initializer, getter, import or registration. For dependencies, inspect source, package exports, configuration, build and test tools, scripts, code generation, migrations, assets, plugins, peer and optional contracts, containers and deployment commands. A dependency referenced only through one of those paths is still used.

Remove a supported dependency through the project's package manager and review the manifest and lockfile together. Preserve unrelated resolved versions. Verify an isolated clean installation and the relevant build, package or deployment artifact; an existing workspace can hide a missing dependency through stale files or a transitive installation. Keep peer and optional contracts unless their removal is separately established as compatible.

Simplify only when the result is easier to understand and its semantics stay the same. Check evaluation order, short-circuiting, default values, zero versus missing values, exception boundaries, identity, mutation, cancellation and async sequencing where relevant. Fewer lines alone is not a benefit. Avoid broad rewrites, reformatting or new abstractions unrelated to the candidates.

Do not silence findings by excluding live entry points, loosening analysis settings or disabling quality gates. Record a false positive and its evidence instead. A valid cleanup can leave unresolved analyzer findings.

## 5. Challenge the change and use the result

Rerun the guards and baseline checks against the final tree. Compare observable behavior before and after using the same controlled inputs, identities and data. Re-establish equivalent starting state when a workflow mutates it; do not reuse changed state as if it were the baseline.

Use `interrogate` for materially risky cleanup, especially dependency, module-initialization, public-boundary or cross-repository changes. Give the adversaries the preserved contract and patch, not a story that the code is dead. Follow that skill's consent, scope and model rules. A bounded independent review can be useful when its full fan-out is unavailable or unauthorized, but do not label that fallback a completed `interrogate` run.

Use `user-qa` to verify affected real workflows and protected neighbors. Let it check required customer, permission and data foundations and create missing authorized test fixtures. For a library, exercise a real consumer import or packaged API; for a CLI, run the built command; for an app, use the running UI or service boundary appropriate to the claim. Static analysis and mocked checks cannot replace that evidence. Include the clean-install or packaging path when a dependency or exported surface changed.

Keep verification separate from repair. If `user-qa` or an adversary finds a regression, preserve the failure and revert only this cleanup's responsible change, or make an explicitly authorized repair in a separate step and rerun the same checks. Do not change a test to accept the regression. Missing tools, consumers or fixtures leave affected outcomes blocked or unverified; they do not become passes.

## 6. Report the removal evidence and its limits

Report what was removed or simplified, why each removal was supported, what remained live or unresolved, the scope and revisions inspected, before/after checks and actual workflow evidence. Record additions to the tests separately from mechanical test updates, and name any missing discriminating or independent check. A scanner's exit code is not a count of proved-safe deletions.

Use `fact-check` on claims such as unused, behavior preserved, tests pass, fewer dependencies or no regressions found. Give it the pinned diff, candidate records and raw results. Keep verification claims scoped to the paths exercised. Do not promise that no regression is possible or call unknown consumers checked.

Before adopting or substantially changing the procedure, use [references/evaluation.md](references/evaluation.md). Structural validation does not prove that an agent performs the audit or protects behavior.

## Where to go next

| Need | Skill |
|---|---|
| The design family's front door or a cleanup that exposes a design decision | `architect` |
| Audit business rules, platform boundaries and consumer contracts | `system-context` |
| Prove that a behavior guard can fail | `tdd` |
| Challenge a risky cleanup with executable counterexamples | `interrogate` |
| Verify affected workflows through real user surfaces | `user-qa` |
| Check the cleanup report's factual claims | `fact-check` |
| Assess test removal separately from production cleanup | `prune-tests` |
| Remove comments that repeat code | `no-comments` |
| Reshape code around explicit contracts after that design is warranted | `functional-architecture` |

## When NOT to use it

- A new feature, a bug fix, a public API removal or a data migration needs its own authorized behavior change. Do not hide it in cleanup.
- Missing consumer access or unexplained dynamic registration makes a deletion unresolved, not safe. Retain it while checking better-supported candidates.
- A rewrite whose benefit is only a smaller line count adds review cost without established value.
- Broad cleanup has real context, build and verification costs. A narrow patch is preferable when the available evidence cannot support a wider one.
- This procedure supports bounded evidence of preserved behavior. It is not an automatic dead-code oracle or a guarantee that untested environments cannot regress.
