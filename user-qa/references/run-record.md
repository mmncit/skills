# Fixtures and run evidence

Use an owned output directory for each run. Keep original observations when a result is corrected or superseded. Record repository-relative source references and revision-qualified links; in shared reports, link uploaded artifacts or summarize verified results rather than linking to files on the author's machine. Keep credentials and session tokens out of reports.

## Scenario record

Each scenario needs:

| Field | Record |
|---|---|
| Identity | Stable scenario ID, app, journey and prerequisite scenarios. |
| Requirement | Source, source revision, approved/observed/proposed/inferred status, applicability and any unresolved conflict. |
| Actor | Test customer or tenant, user ID, intended role, observed effective permissions and authentication method without secrets. |
| Starting state | Relevant data and the setup steps that establish it. |
| Action | Reproducible user steps or exact CLI/API requests, including inputs. |
| Expected | Observable result derived before the action, including forbidden side effects. |
| Observed | Actual output, final state, time, evidence references and execution identity. |
| Verdict | Passed, failed, blocked or unverified, with reason and independence limits. |
| Fixture lifecycle | Created IDs, ownership marker, retained demo fixtures, cleanup performed and cleanup gaps. |

For connected apps, pin every relevant repository and the runtime version actually observed. Record the boundary crossed and the contract owner. An app accepting a request does not prove that another app consumed it or that a worker completed it.

## Provision the actor and data

Find reusable test fixtures whose effective permissions match the scenario. Reuse only when their state is suitable and the run will not disrupt another test. Otherwise create run-owned fixtures through the documented setup path. An email-shaped identifier is not proof that a real account or a usable session exists.

Record a role matrix before testing. For example, an editor can modify a record in its own customer, a reader can view but not modify it, and an equivalent user in another customer cannot read it. Those expectations need application requirements; the role names alone do not establish them.

Provision required account states, role grants, customer memberships and representative entities. Exercise the login or token path and verify effective access. Stale sessions and feature flags can make requested grants differ from the access actually tested. For an intentional revocation scenario, check the promised session behavior instead of signing in again to conceal it.

Create enough data to distinguish outcomes. Averages need zero, missing and nonzero values when those cases matter. Lists and pagination need enough records to cross the relevant boundary. Isolation needs another customer with otherwise comparable data. Keep expected values independent of the app's own totals, labels or helper functions.

Cleanup only records whose run ownership is established. Retain reusable demo users or entities when requested or when that is the documented test convention; record their final state. Do not delete pre-existing fixtures or reset a shared database. Failed cleanup is a reported gap, not a reason to erase run evidence.

## Evidence and verdicts

| Verdict | Meaning |
|---|---|
| Passed | The identified build was exercised and its observed outcome met the settled expectation. |
| Failed | An observed product outcome contradicted a settled requirement. Include the concrete witness. |
| Blocked | A prerequisite prevented execution, such as a missing test role, inaccessible service or unavailable browser. |
| Unverified | Available evidence cannot settle the claim, such as ambiguous intent, unknown running revision or an incomplete observation. |

Not applicable is a scoped exclusion with a reason, never a passed scenario. Separate it from the verdict totals. Report partially exercised scenarios without promoting their unobserved outcomes to passes.

Include a healthy comparison for a reported failure where practical. A broad permission check that denies everyone can satisfy a negative assertion while breaking the allowed journey. A value repeated consistently across screens can still be numerically wrong.

Keep the scenario's expectation fixed. If an authorized decision changes it, record the source and supersession, retain the old result, and run a new scenario revision. If the source, test, fixture state or running app changes during assessment, invalidate and rerun affected observations. Matching source hashes alone do not prove unchanged fixture or deployment state.

## Handoff to repair

Hand over the failing requirement, affected app or boundary, actor, starting data, exact reproduction and raw evidence. Include a suggested regression without editing existing assertions during verification. If a scratch scenario exists, retain it with the run and name any unavailable dependency.

A later repair run must re-establish the same prerequisites and check the failure plus protected neighboring behavior. Preserve the original failure, the repaired revision and both outcomes. Keep claim verification separate from runtime execution: accurate prose about an incomplete run is still an incomplete run.
