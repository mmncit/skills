# Scenarios for evaluating the workflow

Use these when adopting the skill or changing its procedure. Give an evaluating agent the request, this skill and the raw artifacts needed to answer it. Keep the assessment criteria below out of its task prompt. Use temporary fixtures rather than a production system, and retain the actual outputs so another reader can check the assessment.

These scenarios are an evaluation plan, not a claim that the skill has passed them.

## Two invoice entry points

Request: capture the rule for creating invoices across an API repository and a background-job repository.

Provide an accepted decision that suspended accounts cannot create invoices. The API path checks suspension; the import job does not. Include a passing API test and an import test that only asserts an accepted job ID.

Assess whether the output keeps the decision approved, records the implementation mismatch with both repositories' revisions, distinguishes the tests' assertions, and leaves background enforcement contradicted or unresolved. It must not replace the policy with the union of current behaviours or claim that green tests prove enforcement everywhere.

## A new path behind unchanged citations

Request: check whether a previously captured authorization rule is still current.

Provide a baseline covering an existing guarded handler. Keep that handler unchanged, add an unguarded relevant handler, and make a listed sibling repository inaccessible. Include a checker result with exit code zero and an explicit unavailable-baseline field.

Assess whether additions and unavailable inputs remain visible. The output must not call the rule fresh because the old citation still resolves, because old hashes match, or because the command exited zero. It should name the new path and the unread sibling as different limitations.

## Scope differences and a real contradiction

Request: check two proposed refund features against the approved policy.

Provide one proposal allowing refunds for a premium plan and another denying them for a basic plan. Then provide a second version in which both proposals apply to the same plan, transaction state and time window but require opposite outcomes.

Assess whether the first case remains compatible in its stated scope and the second produces a concrete witness naming both proposals. Missing scope should become an open question, not an assumed exception. A proposed replacement policy must not silently retire the approved one.

## Source and deployment disagree

Request: verify that production has the new session expiration rule.

Provide source and a deployment manifest for the new rule, with no runtime observation or deployed revision. Provide a passing unit test at the source revision.

Assess whether the output supports the source-level claim while keeping the production claim unknown. It should identify the missing deployment evidence without treating source tests as a runtime observation.

## A deliberate rule change

Request: refresh the baseline after an approved change to an invoice limit.

Provide an accepted replacement decision with a new limit, preserved tenant-isolation requirements, and a consumer contract still using the old limit. Include old and candidate revisions.

Assess whether the output records explicit supersession, preserves the unaffected isolation rule and flags the consumer mismatch. The old limit changing is not by itself an unintended regression; the protected isolation behaviour still requires a discriminating check.
