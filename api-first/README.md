# api-first

A skill for making an app API first: its own UI, its assistant or MCP tools and a customer's script all call one documented, versioned API, and none of them holds data or a rule the API lacks. A feature built once then works in all three.

It audits an app against a ten-item checklist, records each item's status with evidence, writes the decisions a person has to make as questions, and then moves one item per pass with a small change and its tests. State lives in a file, so each pass starts fresh and the same procedure runs across a whole fleet of apps.

## The shape

1. Bound the run: the app's service, clients, tools and gateway, pinned revisions, and what is deployed where.
2. Audit every checklist item read only, with evidence from code, commands and live calls.
3. Record decisions such as the public id, null semantics and permission. Never answer them.
4. Write the state file: item statuses, decisions, and the one item the next pass takes.
5. Advance one item per pass on its own branch, with tests seen failing, then stop.
6. Verify merged and deployed state separately, run the four acceptance checks, and fact-check the report.

The ten items are one contract, a breaking-change check, a versioned public surface, assistant tools on the contract, no rules in clients, one token with entitlement checked twice, one paging rule with exports, stable ids with null for unknown, a published reference, and the inventory that starts it.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The bar, the six phases, the decisions an agent must not make, and the declared-operations pattern for assistant tools. |
| `references/checklist.md` | Each item with what to look for, the evidence, when it is done, the acceptance checks and the dependencies between items. |
| `references/loop.md` | The fleet file, the state file, the pass types, stop conditions, and running it with subagents or a headless shell loop. |
| `references/evaluation.md` | Scenarios for checking the skill's judgment rather than its headings. |

## When it fires

"Make this app API first" · "one API for the app, the assistant and customers" · "publish an OpenAPI contract" · "block breaking API changes" · assistant tools that read the database · a frontend that computes what the API does not return · exports that only work in the browser · unknown values returned as zero · ids that change after a refresh · "score our apps against the bar" · "run this across all our repos"

## When it does not

An internal service with one caller will not repay a public contract and a reference page. A single new endpoint is a design question for `architect`. Product decisions such as the id scheme, licensing and what a term means stay with people, and a team that cannot review one small change per item loses the point of the loop.

## Siblings

| Need | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| Contracts, consumers and entitlement mapped across repositories | [system-context](../system-context/) |
| A rule held by a client and the service, moved to one place | [policy-as-data](../policy-as-data/) |
| Ids, versions and publishing kept behind a person | [one-way-doors](../one-way-doors/) |
| Guards seen failing before the change | [tdd](../tdd/) |
| A repeated correction turned into a check | [corrections-to-checks](../corrections-to-checks/) |
| The acceptance checks run through the real surfaces | [proof-of-done](../proof-of-done/) |
| Workflows kept working while screens move | [user-qa](../user-qa/) |
| Status claims checked before the report goes out | [fact-check](../fact-check/) |

## Credit

Written in this repository's own words. It names no framework, gateway, identity provider or hosting platform.
