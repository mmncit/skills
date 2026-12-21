# system-context

A skill for extracting business and platform knowledge from existing code, across one repository or several, and checking it as the system changes.

It keeps observed behaviour separate from approved requirements and proposed changes. Every claim has evidence at a repository revision, an explicit scope and a record of what was checked. A refresh can expose a broken requirement without quietly replacing it with the broken behaviour.

## The shape

1. Answer one bounded question without creating a store.
2. Capture one area's terms, rules, ownership and contracts with evidence and declared gaps.
3. Connect repositories through both ends of their contracts, shared resources and deployment configuration.
4. Refresh affected claims, check proposed features for conflicts, and test the behaviours a change must preserve.

Most onboarding work stops at one area. Cross-repository work needs a revision for every source and a shared record of the boundaries between them.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The scope ladder, capture and refresh procedure, evidence boundaries, delivery and limits. |
| `references/records.md` | Claim, repository, contract and check records, with an example connecting an approved rule to observed implementations. |
| `references/checks.md` | Claim verification, feature conflicts and behavioural regression checks. |
| `references/evaluation.md` | Scenarios for checking whether the workflow makes the right distinctions. |

## When it fires

"Extract the rules from these repos" · reconstructing missing specifications · business and platform onboarding · inconsistent terminology across services · a feature that might violate an existing rule · stale source evidence · a producer and consumer changing independently · "check this spec against the code" · "what could this change regress"

## When it does not

A small lookup needs an answer, not a new documentation system. Routine instruction and memory cleanup belongs to `agent-context`; prose about one change belongs to `fact-check`. A model extracted from source cannot decide undocumented business intent or establish which version is deployed. Meaningful regression checks still need executable behaviour and a trustworthy expected result.

## Siblings

| What you are looking at | Skill |
|---|---|
| A QA assessment through real user workflows, with customer and data prerequisites | [user-qa](../user-qa/) |
| The design family's front door | [architect](../architect/) |
| The instructions and memories an agent loads | [agent-context](../agent-context/) |
| The prose shipped with a change | [fact-check](../fact-check/) |
| A rule that needs a test proved to fail | [tdd](../tdd/) |
| A policy duplicated across deployment boundaries | [policy-as-data](../policy-as-data/) |
| An app's UI, tools and scripts moved onto one versioned API | [api-first](../api-first/) |
| A new request turned into an accepted intent before it is checked here | [capture-intent](../capture-intent/) |
| The finished implementation, attacked with concrete inputs | [interrogate](../interrogate/) |

## Credit

The procedure is written in this repository's own words. It combines methods examined on 2026-12-06:

- [DiUS codebase-discovery](https://github.com/DiUS/agent-toolkit/tree/ce859b342b9451a42d3a25e4628d0be039441d24/skills/codebase-discovery) for evidence-led discovery, stakeholder validation, coverage and claim provenance.
- [DeepInit](https://github.com/deepfusionlabs/deep-init/tree/d8dc688aea5b939695b67495f1de1277007a3b60/skills/deep-init) for component and cross-cutting context, incremental refresh and the distinction between citation checks and claim correctness.
- [Reversa](https://github.com/sandeco/reversa/tree/0d4e01d9f28926ae1379cfc68f4588ce8e1026b0/agents/reversa) for carrying extracted rules into later feature work and retaining expectations for subsequent checks.

These are methodological sources, not dependencies or claims that the tools interoperate. The per-repository revision manifest and separation of approved rules from refreshed observations are part of this synthesis.
