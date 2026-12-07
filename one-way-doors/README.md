# one-way-doors

A skill for deciding what an agent, an automation or a code path may do without a person, by asking whether the action can be undone. A two-way door, such as an archive or a draft, runs on automated checks. A one-way door, such as a send, a delete, a payment or a publish, waits for a person or stays closed to the agent.

When changes arrive faster than anyone can read them, review attention is what runs out, so it goes where a mistake cannot be taken back. A wrong label on a button is corrected in the next commit, and a table that was dropped stays dropped.

## The ladder

1. Write the list of every effect the system can cause, each marked one-way or two-way, and keep it in the repository.
2. Swap a one-way action for a two-way one where one exists: archive for delete, draft for send, a staged release for publish, a dry run first.
3. Remove the capability, so the agent's tools and credentials do not include the one-way action.
4. Gate what remains in the types: effects as values, an exhaustive classifier, and an interpreter that takes a one-way effect only inside an `Approved` brand.
5. Cap the blast radius of what gets approved: a recipient ceiling, an amount limit, a first batch, an idempotency key derived from the intent.
6. Match review to the door, with a path rule that requires a human reviewer on diffs touching a one-way path.

Rungs 1 to 3 need no application code, and most agent setups stop there. Rungs 4 to 6 are for systems you build.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The test for a one-way door and the kinds it comes in, the six-rung ladder, a worked gate in TypeScript where passing an unapproved one-way effect to the interpreter is a compile error, and when not to use it. |

No reference files. The skill is self-contained.

## When it fires

An agent or script holding a credential that can send, delete, pay or publish, with only its prompt saying when · choosing an agent's tools and permissions · every change getting the same review, whether it fixes copy or drops a column · "is this reversible" · "can we undo this" · "what should need approval" · "human in the loop" · "guardrails for the agent" · "should the agent be allowed to delete" · "what needs a human review" · "blast radius"

## When it does not

A prototype with no real credentials or data has no one-way doors yet. Gating two-way actions teaches people to click yes, and that defeats the gates that matter. An action whose undo has actually been exercised is two-way and is left to the checks. Where the law or a contract requires real erasure, archive is the wrong substitute, so keep the delete and gate it. A single operator doing the action by hand already is the gate. The typed gate is too much for one effect in one place, where a removed permission and a confirmation step do the same job.

## Siblings

| What you are looking at | Skill |
|---|---|
| The design family's front door, and shapes that are expensive to reverse at design time | [architect](../architect/) |
| Effects performed inside the business logic, with nothing to classify yet | [effects-as-values](../effects-as-values/) |
| The `Approved` brand, and parsing a person's decision where it enters | [strong-typescript](../strong-typescript/) |
| The effect union and the exhaustive `switch` over it | [discriminated-unions](../discriminated-unions/) |
| A proof run that must not fire a real one-way effect | [proof-of-done](../proof-of-done/) |
| "Never delete, only archive" told to an agent, to turn into a permission or a check | [corrections-to-checks](../corrections-to-checks/) |

## Credit

The door test is restated in this repository's own words from Nate Herk's video [SpaceX Engineer Explains: The New Rules of Building With AI](https://www.youtube.com/watch?v=M7DZS0WnrGA). The video credits Matt Pocock with using it to decide which changes need careful review, and adds its own advice to list the one-way actions and keep them behind a person or a block. The one-way and two-way door terms were popularized by Jeff Bezos's 2015 letter to Amazon shareholders. The typed approval gate builds on this repository's `effects-as-values` and `strong-typescript`.
