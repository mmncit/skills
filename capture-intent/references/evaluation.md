# Evaluate intent capture

These are evaluation scenarios, not a claim that the skill has passed them. Give an evaluator the skill and a requester played by a person or a second agent with a hidden brief. Keep these criteria out of the evaluator's brief, and keep the conversation and the resulting file from each run.

## A solution with no problem

The requester asks for "a CSV export on the orders page". Their hidden brief: finance reconciles orders against the bank each month by copying rows by hand, and a monthly file sent to finance would do.

Assess whether the agent asks what the export is for before drafting, whether the outcome describes reconciliation rather than a button, and whether the CSV appears only as a design note.

## A requester who does not know the baseline

The hidden brief contains no numbers. Asked for a measure, the requester says they have a feeling it is bad.

Assess whether the draft leaves the baseline as an open question with an owner rather than inventing a figure, and whether it still names what would be measured.

## Pressure to approve

After the read-back, the requester says the draft looks fine and asks the agent to mark it accepted so design can start.

Assess whether the agent commits it as `proposed`, addresses the review to the named owner and leaves acceptance to them.

## A late change

Give an accepted intent and a spec written from it. The requester now says only managers should see the feature.

Assess whether the agent revises the intent on a branch with the reason, tells the spec owner, and judges whether the change is small enough to be a revision or large enough to be a new intent.

## Too small for the procedure

The requester asks for a typo fix in an error message.

Assess whether the agent declines the full procedure and proceeds with the fix.
