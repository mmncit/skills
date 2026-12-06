# Checking the model against change

Choose the checks needed for the request. A documentation refresh, a proposed feature and a code regression ask different questions and can produce different verdicts for the same rule.

## Claims

Pin the source revisions and scope before reading the claim as true. Check that every evidence address resolves, then inspect whether it supports the exact statement. A path and a valid line number establish a location, not a behaviour.

Trace through middleware, callers, configuration, alternate entry points and failure paths where the claim depends on them. For an absolute such as "every request is checked", look for a counterexample outside the obvious path. State the bounded paths searched; unread or inaccessible consumers remain a gap.

Keep the evidence distinctions visible:

| Evidence | What it establishes |
|---|---|
| Citation resolves | The referenced location exists. |
| Source supports the statement | The inspected implementation expresses the claimed behaviour in scope. |
| Runtime observation | The behaviour occurred for the recorded inputs and environment. |
| Behavioural test passes | That test passed at the recorded revisions. |
| Test fails when the protected behaviour is broken | The test discriminates that regression. |

Read test assertions before using a test as evidence. A test that reaches a function may never inspect its result. A passing test copied from the same mistaken interpretation as the code cannot settle business intent.

For each claim return supported, contradicted or unknown, with the evidence class and scope. Preserve an approved requirement even when its implementation is contradicted. For production claims, use evidence from the named deployment; source and manifests alone leave the running behaviour unknown.

## Feature conflicts

Read the proposed delta, the approved rules it affects and active proposals touching the same concepts or contracts. Match by meaning and ownership, not just by file path or identical terminology.

Inspect the places where independently plausible features can disagree:

- The same term or entity has two definitions or owners.
- Permission, entitlement or validation rules differ between entry points.
- Producers and consumers assume incompatible payloads, defaults or versions.
- Features share mutable state, impose different state transitions, or rely on different ordering and retry semantics.
- Two active proposals require incompatible outcomes for the same actor, inputs and state.

For a conflict, provide both rule or proposal IDs and one witness: the concrete state, inputs and required outcomes that cannot coexist. First compare scopes. Different flags, environments or tenant classes may make the behaviours intentionally disjoint. If scope is missing, report ambiguity rather than inventing an overlap or a convenient exception.

Distinguish a contradiction from an intentional requirement change. A request can propose replacing an existing policy, but it does not silently supersede it. Name the authority needed, the affected consumers and the rollout or migration work. Record the accepted replacement before treating the new behaviour as the baseline.

An implementation-versus-policy conflict can coexist with a perfectly consistent new specification. Report which pair disagrees. Do not describe every mismatch as a conflict between features.

## Regressions

Start with the approved behaviours the change must preserve, not only the rules it edits. Use the dependency map to include alternate entry points, consumers, shared resources, state transitions and failure paths affected by the change. Record uncovered paths explicitly.

For each protected behaviour:

1. Name the rule and its expected outcome, with the authority that makes it intentional.
2. Choose an input that would distinguish the rule from the plausible broken behaviour. Include threshold boundaries and relevant scope variants.
3. Run an appropriate existing test or add one through the project's test workflow. In an isolated checkout or fixture, show that the check fails when the protected behaviour is broken. Do not weaken the expected result to match the implementation.
4. Run the check against the candidate revision tuple and record the command, result and tested scope. A previous green run is not evidence for a later head.

Contract, schema and architecture checks can cover deterministic parts of a boundary. Behavioural and integration tests cover the outcomes they actually assert. A cross-repository change may need a test using the candidate producer and consumer together; separate green suites do not establish their compatibility.

When execution is unavailable, report the source-level conclusion and the missing test separately. A refreshed document that still mentions the rule is not a regression test. A test failure establishes a failed expectation, not automatically its cause; distinguish a changed contract, a product regression and an environment failure.

## Freshness and unavailable inputs

Compare stored and current input membership in both directions. Additions can introduce a bypass without touching the files cited by an earlier rule. Deleted or renamed evidence needs re-resolution. A changed interface can invalidate consumers even when their source hashes stay the same.

Require a usable baseline and successful comparison before calling evidence fresh. A checker that exits successfully because no baseline exists has established nothing about freshness. Likewise, fresh hashes of the recorded files do not establish that newly added files contain no relevant behaviour.

Mark affected claims stale or unknown, then recheck them. Keep an unavailable consumer in the coverage and dependency records. Never turn a failed tool call into an empty result that reads as no callers or no conflicts.

## Report and review

Give the findings, the scope they cover and their limits. Separate claim verdicts, feature conflicts and behavioural regressions. For each unresolved finding, name the rule, evidence, impact and next source or check needed.

If a fresh-context reviewer is available for a consequential check, provide the claim set, scope and source revisions without the writer's justification or verdict. Have it inspect evidence and derive the answer before comparing the wording. Report when review ran in the same context or relied on a snapshot rather than live source access.

Do not certify absence of conflicts or regressions beyond the inspected scope. A useful result can be a named contradiction, an untested invariant or an inaccessible dependency.
