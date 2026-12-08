# user-qa

A skill for checking an app or connected apps through real user workflows. It establishes expected behavior from requirements, checks customer access and data management first, and verifies what the running product does. Green tests are supporting evidence, not the verdict.

Verification keeps the product and existing tests fixed. Missing test users and entities are created through supported setup paths in the authorized test environment. A fresh verifier challenges consequential findings and claimed fixes; `fact-check` checks the report against the evidence.

## The shape

1. Bound the journeys and identify the source, tests and running app.
2. Use `system-context` to distinguish approved rules from observations and proposals.
3. Verify customer or tenant management, effective permissions and data lifecycle before dependent features. Create missing test fixtures with the required roles.
4. Drive successful, rejected and protected neighboring workflows through the real user surface.
5. Reproduce findings and use a fresh verifier where available.
6. Check the report with `fact-check`, retaining failures, blockers and unverified scope.

A small change needs its affected journeys and prerequisites. A project sweep needs explicit coverage boundaries. Neither needs an invented bug quota or a repair disguised as verification.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The assessment phases, fixed-test rule, foundation checks, real workflow execution and verdicts. |
| `references/run-record.md` | Scenario and fixture records, permissions, evidence, cleanup and the repair handoff. |
| `references/evaluation.md` | Scenarios for checking whether the skill catches defects without inventing failures or weakening tests. |

## When it fires

"QA this app" · "test it like a real user" · "verify the project" · "create demo users for testing" · "test with different permissions" · "check customer and data management first" · green tests with no observed user workflow · a change across apps whose final business effect is unverified

## When it does not

A source lookup or unit-test task does not need a QA session. Missing accounts, tools or services can block execution; static reading does not substitute for the missing run. Broad exploration costs time, and an observed local result cannot establish production behavior. This skill provides a procedure, not a technical sandbox or an automatic release gate.

## Siblings

| Need | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| Business rules and platform contracts with source evidence | [system-context](../system-context/) |
| The factual claims in the QA report | [fact-check](../fact-check/) |
| Proof that one task works through its user surface | [proof-of-done](../proof-of-done/) |
| A discriminating regression before repair | [tdd](../tdd/) |
| Adversarial implementation review | [interrogate](../interrogate/) |

## Credit

The workflow is written in this repository's own words. It draws on methods examined on 2026-12-07:

- [opslane/verify](https://github.com/opslane/verify/tree/f7ed07b8af4ccc243fd3242804e5b9c74cc34d7c) for requirements derived independently of the implementation, separate assessment and repair, and observations tied to per-criterion evidence.
- [enhance-qa](https://github.com/rohanvijaykumar/enhance-qa/tree/705226b2ad50dc773b1154cf6f524c0fabb84b05) for black-box testers, a fresh verifier, immutable expectations during repair and records carried across builds.
- [gstack](https://github.com/garrytan/gstack/tree/1463be9bdaca5e9c7f9123bf0901f97de93819a5/qa-only) for report-only exploration, exact failure replay and explicit blocked coverage.
- [agent-browser dogfood](https://github.com/vercel-labs/agent-browser/tree/72471a630e5bf22cdadcd496ec1869119e81e030/skill-data/dogfood) for browser exploration without reading the app's source and reproduction evidence matched to the issue.
- [Qualiow](https://github.com/willcoliveira/qualiow-exploratory-testing-skills/tree/c1926dc17b7812709c1196e8d76a4043a883428d/agents) for a verifier that receives a claim and raw evidence without the finder's reasoning, and distinguishes refutation from inability to reproduce.

These are methodological sources, not dependencies or claims of interoperability. No source text or implementation code is copied. The customer, permission and data preflight and integration with `system-context` and `fact-check` are part of this synthesis.
