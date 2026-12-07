# Records for a system model

Reuse a project's existing records if they can express these distinctions. The example shapes below describe the required information, not a new file format or a dependency on a schema validator.

## Repository evidence

Record the repository identifier, inspected commit, relevant working-tree changes, included and excluded areas, and coverage. For a dirty tree, the evidence address needs a file hash or patch digest as well as the commit. Include relevant untracked files in that inventory.

For each environment observation, record the environment, observation time and deployed revision or artifact identity. If those are unavailable, retain the configured deployment as source evidence and mark the running version unknown.

A multi-repository check uses a revision tuple: one revision and working-tree identity per source. Do not replace it with the newest commit timestamp or one workspace-wide hash. A repository that cannot be read remains an unavailable dependency in the tuple.

## Claims and decisions

Give each substantive rule a stable, repository- or system-qualified ID. Keep the statement small enough to fail for one reason. Split a sentence that mixes observed behaviour, intended policy and a claim about testing.

Each record needs:

- Kind: observed, approved, proposed or inferred.
- Statement and scope: environment, tenant or user class, flags, defaults and version constraints where relevant.
- Authority for an approved rule: the owner, accepted decision or contract that settles intent, with its source and date.
- Source evidence: repository, revision, path and symbol or stable anchor. Lines help navigation but are secondary addresses.
- Dependencies: other claims, producers, consumers, configuration and shared resources whose change could invalidate the conclusion.
- Checks: what was examined or executed, at which revisions, with its result and limitations.
- Freshness: current for the inspected inputs, stale, or unknown because a required input could not be compared.

Evidence strength and authority are independent. A clear source reading can strongly support an observed rule without proving that the business wants it. An accepted decision can establish a requirement whose implementation is currently contradicted.

Do not collapse them into a confidence score or a single green status.

## An illustrative rule

This fictional example has an approved policy, two implementation paths and a missing check. The names are sample data, not facts about an existing platform.

```typescript
const rule = {
  id: "billing:invoice-create:001",
  kind: "approved",
  statement: "A suspended account cannot create an invoice.",
  scope: { accountState: "suspended", operation: "create-invoice" },
  authority: { decision: "decisions/R12.md", owner: "Billing owner", date: "2026-12-01" },
  implementations: [
    { repo: "sample/invoice-api", path: "src/create.ts", symbol: "createInvoice" },
    { repo: "sample/invoice-jobs", path: "src/import.ts", symbol: "importInvoice" },
  ],
  requiredChecks: ["interactive-create", "background-import"],
  checks: [
    { id: "interactive-create", result: "source-supported" },
    { id: "background-import", result: "unavailable" },
  ],
};
```

Attach real revision and dirty-tree identities through the repository manifest when using this shape. The missing background check prevents a claim that the rule is enforced on every path. It does not revoke the policy.

## Boundary records

For an API, event, shared table or deployment relationship, record both endpoints and who owns the contract. Include:

| Field | Why it matters |
|---|---|
| Producer and consumer | An endpoint's existence does not establish that a client calls it. |
| Contract and revision | Similar schema names do not prove compatible versions. |
| Data or policy owner | Several writers do not establish which one is authoritative. |
| Environment and routing | A correct local path may differ from the deployed path. |
| Failure, retry and ordering constraints | A valid payload may still violate a workflow. |
| Evidence from both ends | An unavailable sibling repository cannot be inferred from one side. |

Keep a shared record once and link from repository-specific notes. Keep each organization's sources and outputs inside its own access boundary.

## Check history

A check result records the claim ID, revision tuple, scope, method, verdict, evidence and remaining uncertainty. Use the project's verdict vocabulary if it can distinguish supported, contradicted and unknown. Record staleness separately: stale means recheck is needed, not that the claim is false.

Append new results instead of overwriting the earlier ones. A change to an approved rule cites the decision that superseded or retired it. A correction to an observed or inferred claim cites the new source evidence and retains the earlier result. Never recycle an ID for an unrelated rule.

When a requirement changes, record which behaviours should change and which should remain. Keep a regression expectation until a later authorized decision retires it. Repeated passing checks alone do not retire a rule.

## Storage and loading

Keep the revision manifest, domain records, platform relationships, claims and check history on demand in the project's maintained documentation location. An entry point should explain where to find them and how to check freshness. It should not copy their changing hashes, counts or whole service map.

Do not copy credentials, secret values or customer data into evidence. Source locations, object names and redacted observations are usually enough. A tool failure or an excluded source belongs in the coverage record rather than disappearing from the result.
