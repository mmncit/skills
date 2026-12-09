---
name: system-context
description: "Capture the business rules, domain language, platform boundaries and contracts implemented by an existing codebase, and recheck them as code changes. Use when onboarding to an unfamiliar system, reconstructing missing specifications, documenting business logic across repositories, mapping which service owns data or enforces permissions, tracing requests through deployment configuration, or preparing a feature that might contradict existing behaviour. Also use for 'capture our business and platform context', 'extract the rules from these repos', 'check this spec against the code', 'does this feature conflict with another', 'which claims went stale', 'what could this change regress', or refreshing an earlier extraction. Separates observed behaviour from approved requirements and proposals, pins evidence per repository, records gaps, checks affected claims and carries protected rules into regression checks. Not for a PR description alone or a routine AGENTS.md or memory cleanup."
---

# System context

An extracted rule says what the code does at a particular revision. It becomes a requirement only when someone with authority says that behaviour is intended. Keep those two statements separate so a refresh cannot turn a regression into the new specification.

Two symptoms call for this skill. Different repositories use the same business term but enforce different rules. Or a new feature has a plausible specification and nobody can name the existing decisions it might violate.

## Choose the reach

Use the cheapest rung that answers the request.

1. One question: trace the relevant path and report the evidence. Do not create a knowledge base for a one-off answer.
2. One area: capture its terms, rules, ownership and contracts, with evidence and a coverage record. Most onboarding work stops here.
3. Several repositories: connect the relevant areas through producer and consumer contracts, deployment configuration and shared resources. Keep a separate revision for every repository.
4. An evolving system: refresh affected evidence, compare proposed changes with approved rules, and verify the behaviours that must survive a change.

The procedure below supports capture, refresh and check. For a check, reuse an existing baseline and inspect its freshness before relying on it. Missing context is a gap to report, not a reason to generate a complete specification before answering.

## Set the boundary

Name the system, repositories, environments, feature flags and user or tenant classes relevant to the request. Resolve repository instructions before inspecting implementation. Reuse the existing documentation home; keep private topology in a store with the same access boundary as its sources.

Record each repository's revision and whether its working tree is dirty. A commit alone does not describe uncommitted changes. Record the affected file hashes or a patch digest as well, including relevant untracked files. Record inaccessible repositories as unavailable rather than treating their absence as evidence that nothing calls them.

Keep this evidence manifest in the deep context, not in the always-loaded agent instructions. If the user wants a durable store, read [references/records.md](references/records.md) for the records and their relationships. Use its fields with the project's existing format rather than replacing a maintained store.

## Capture behaviour and intent

Start from entry points, contracts, migrations, domain logic, policy checks, scheduled jobs and tests. Follow the relevant paths through validation, decisions, storage and side effects. A graph or symbol index helps locate candidates; inspect the source before recording a rule. Names and comments alone cannot establish behaviour.

Capture what a later change needs to respect:

- Domain terms, their meanings and the component that owns each concept.
- Business decisions, thresholds, state transitions, exceptions and permission checks.
- API, event and stored-data contracts, with producer and consumer evidence.
- Routing, authentication, configuration, deployment and environment differences that change behaviour.
- Failure paths, retries, idempotency and ordering where a workflow depends on them.

Keep a coverage record of the areas mapped, paths inspected and areas still unread or inaccessible. Name excluded files and failed tooling where they could hide a rule. A diagram with every service on it does not mean every service was inspected.

For each claim, record its kind separately from its evidence:

| Kind | What it means |
|---|---|
| Observed | The implementation at the recorded revision does this. |
| Approved | A named authority or accepted decision requires this. Its implementation may still be wrong. |
| Proposed | A requested change that has not superseded an approved rule. |
| Inferred | A hypothesis whose evidence does not settle the statement. |

An approved rule can be contradicted by code. An observed rule can be an accident. When a statement concerns intent, ownership or policy and the available sources do not settle it, retain the question and name who could answer. Ask the highest-impact questions while continuing independent inspection. Do not invent rationale or convert silence into approval.

Use decisions and authorization already given in the session. If the owner has clearly approved replacing a rule, record that supersession without asking for the same approval again. Ask only about a conflict or scope that remains unresolved.

## Connect repositories

For each relevant boundary, identify the producer, consumer, authoritative contract and data owner. Follow both ends: a producer's OpenAPI file does not prove which version a consumer uses. Record the actual SDK, schema, topic, configuration or deployment reference that connects them.

Distinguish a source relationship from a deployed one. Manifests describe a configured deployment; a claim about what is running needs evidence from that environment. Record the observation time and deployed revision when available. A shared database, queue or permission model can connect repositories even when no import connects them.

Put the shared relationship in one maintained platform record and link to it from repository notes. Keep evidence addresses repository-qualified and pin the revision of every source involved. Several recent repository snapshots do not establish that their versions have ever run together.

## Refresh without rewriting requirements

Compare the previous source set with the current set in both directions. Include modified, added, deleted, renamed and relevant untracked files. Recompute membership when boundaries move. A missing manifest, unreadable baseline, failed comparison or unavailable repository means freshness is unknown, not clean.

Map changes to affected claims, then follow their dependencies into consumers, workflows and approved rules. Revisit the cross-repository relationships those changes could affect. File hashes can establish that inspected input changed; they cannot establish that the behaviour stayed correct.

Re-read the affected evidence and append a new check result. Preserve stable claim IDs, decisions and earlier verdicts. Keep approved rules unchanged until an authorized decision explicitly supersedes or retires them. A contradiction between a rule and current code is a finding, not an instruction to make the rule match the code.

## Check claims, features and regressions

Read [references/checks.md](references/checks.md) for the checks required by the request. Keep three questions distinct:

1. Does the evidence support this claim at these revisions and in this scope?
2. Can the proposed behaviour coexist with the approved rules and other active proposals?
3. Does the changed implementation still satisfy the behaviours it was supposed to preserve?

Return a verdict per claim or conflict, with its evidence and limits. A resolving citation, a source reading, an observed runtime result and a passing discriminating test are different evidence. None implies the others.

Use a fresh-context reviewer for consequential rules or cross-repository changes when available. Give it the claim set, scope, revision manifest and raw source access. Have it derive the facts before judging the wording. If verification runs in the writer's context, say so. Do not label that pass independent.

## Deliver a usable baseline

Keep the always-loaded entry point short: where the domain and platform records live, how to check them, and the few traps a contributor would otherwise miss. Keep detailed rules, evidence and check history on demand. A documented invariant worth enforcing should also have a type, contract check or behavioural test where practical.

Report the scope and revisions checked, coverage gaps, supported and contradicted claims, unresolved conflicts, stale or unavailable evidence, and the tests actually run. Name any rule whose proof is only a source reading. State the next action for unresolved items without claiming the whole system is verified.

Before adopting or substantially changing this workflow, use the scenarios in [references/evaluation.md](references/evaluation.md) to check its decisions. Structural skill validation does not establish that an agent follows the procedure.

## Where to go next

| Situation | Skill |
|---|---|
| Remove proven unused code and simplify after a context audit, preserving behavior | `code-cleanup` |
| A QA assessment through real user workflows, with customer and data prerequisites | `user-qa` |
| The context exposes a design or ownership decision that needs settling | `architect` |
| The agent's instructions or memories need pruning or repair | `agent-context` |
| A PR description or report needs its factual claims checked | `fact-check` |
| A protected behaviour needs a test proved to fail | `tdd` |
| Two separately deployed units duplicate a business policy | `policy-as-data` |
| The implementation itself needs an adversarial check | `interrogate` |

## When NOT to use it

- A local question that one source reading answers does not need a durable system model.
- A routine edit to AGENTS.md or a memory belongs to `agent-context`. Reconstructing the underlying system is the distinction.
- A new idea with no implementation needs requirements and design, not invented code evidence.
- Code extraction cannot settle an undocumented business decision or establish what production is running. Keep those claims unresolved until their sources are available.
- This skill is a procedure, not an installed graph service, automatic CI gate or proof that no conflicting feature exists. Its coverage is bounded by the sources and checks actually examined.
