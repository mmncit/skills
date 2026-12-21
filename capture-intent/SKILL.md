---
name: capture-intent
description: "Capture why a change should exist, before any spec or code, as a short intent file that the requester confirms and an owner accepts or closes. Use when someone says 'write up the intent', 'capture the intent', 'turn this idea into an intent.md', 'what problem are we solving', 'before we write the spec', 'help me describe this feature request', 'I have an idea for the product', 'a customer asked for X', 'this alert keeps firing, should we change something', or when a request arrives as a solution ('add a button that...') with no stated problem, nobody can say how they would know it worked, a spec debate is really about the goal, or a finished feature met the ticket but not the need. Interviews the requester one question at a time, drafts from a fixed template with every unknown left as an open question, reads it back for correction, commits it for the owner, and links the spec, design, proof and PR back to it. Not for a bug with a clear reproduction, a refactor that changes no behavior, a spike, or deciding on the owner's behalf whether the intent is accepted."
---

# Capture intent

Before anyone writes a spec, write down why the change should exist: the problem in the requester's own words, who has it, what better looks like and how anyone would tell, what limits the answer, and what is out of scope. Commit it where the team can review it, and let the person who owns the product accept it or close it. Every later artifact points back to that file, so a disagreement about the design can be settled against the goal instead of against memory.

Two symptoms call for this skill. A request arrives as a solution, "add an export button", and nobody has said what the export is for. Or a feature shipped exactly as specified and the requester still says it is not what they needed.

The work is a fixed sequence. A small request needs every phase but takes minutes; the questions in phase 3 are where the time goes, and they are the point.

## 1. Find the home and the owner

Intent lives in version control, one Markdown file per intent, so its author, its dates and every revision are in the history without anyone keeping a record. For a single product, use an `intent/` folder in the product's repository, with files named `YYYY-MM-DD-short-name.md`. A separate repository for intent pays off only when intents routinely span several repositories.

Name the owner before drafting: the one person who accepts or closes this intent. If nobody can be named, that is the first open question, and the file can still be drafted.

If the home does not exist yet, propose it. Who may write to it and who may merge into it is a decision for the team, not for the agent.

## 2. Hear it in their words

Ask the requester to describe it as they would to a colleague: what they cannot do today, who else runs into it, and what would be better. Do not ask for formal language and do not translate what they say into a solution yet.

Keep their wording. A paraphrase that sounds cleaner can quietly change the meaning, and the requester is the only one who can tell.

## 3. Ask until it is concrete

Ask one question at a time and wait for the answer. Each question closes a gap in the template, roughly in this order:

1. Who exactly has the problem, and how many of them.
2. What they do today instead, and what it costs them: time, money, errors, a customer lost.
3. What would be observably different if it were solved.
4. How anyone would measure that, what the number is today, and what it should become.
5. What limits the answer: a date, a budget, a regulation, a system that cannot change, a data source that must be used.
6. What is deliberately out of scope.

When the requester proposes a solution, ask what it would get them. Record the answer as the outcome. Keep the solution only as a constraint if it truly is one, such as a contract that names it, and otherwise as a note for design.

Stop asking when every section of the template can be filled from what was said. Anything the requester does not know becomes an open question, not a guess.

## 4. Draft from the template

Write the file from [references/template.md](references/template.md). Before showing it, check the draft against these rules, and fix what fails:

- Every sentence traces to something the requester said or to a named source, such as a ticket, an alert or a dataset. Nothing is inferred to make a section look complete.
- The problem and the outcome contain no implementation: no screens, endpoints, tables or libraries, unless phase 3 established that one is a constraint.
- The outcome has at least one measure with a baseline, or an open question saying the baseline is unknown and who can find it.
- Out of scope names at least one thing a reasonable reader might otherwise assume is included.
- Each open question has an owner, or is marked unowned.
- The status is `draft`.

## 5. Read it back

Show the requester the draft and ask what is wrong, not whether it is right. A requester asked to approve tends to approve; one asked to find the mistake reads it. Apply the corrections, and repeat until they have none.

## 6. Commit it for the owner

Commit the file to its home on a branch and open a review addressed to the owner, or follow the home's own rules if they differ. Set the status to `proposed`.

The owner accepts by merging and setting the status to `accepted`, or closes the review with a reason and the status `closed`. The agent never sets either status. A closed intent stays in the history; the reason it was closed is worth as much as an accepted one.

## 7. Use it downstream

An accepted intent is the input to the next stage, and each later artifact links to it by path:

- Check the intent against existing business rules and contracts with `system-context` before a spec is written. A conflict found here costs a conversation; found after the build, it costs the build.
- Design starts from the outcome and constraints, with `architect`.
- The measures in the outcome become the proof targets in `proof-of-done`.
- The pull request names the intent it serves.

## 8. Revise it honestly

An intent that changes after its spec has been written is a signal, not a failure. Make the change on a branch, say in the review what was learned and why the intent moved, and tell whoever owns the spec. A change large enough to alter the problem or the outcome is a new intent that links to the old one, which is then closed.

A production measure leaving its expected range, an incident, or a ticket that keeps coming back are all ways a new intent starts. Link the alert or ticket as its source.

Three numbers, all readable from the history, say whether this is working: the time from first conversation to a committed intent, the share of intents the owner accepts, and how many intents change after their spec's first commit. A rising last number means phase 3 is ending too early.

Before adopting or changing this procedure, use [references/evaluation.md](references/evaluation.md).

## Where to go next

| Need | Skill |
|---|---|
| The design family's front door, once the intent is accepted | `architect` |
| The whole lifecycle from intent to production, phase by phase | `sdlc` |
| The intent checked against existing rules and contracts | `system-context` |
| The outcome's measures turned into a proof that the work is done | `proof-of-done` |
| Workflows checked against requirements sourced apart from the code | `user-qa` |
| Claims in the intent or the later report checked before others read them | `fact-check` |

## When NOT to use it

- A bug with a clear reproduction. The reproduction is the intent; write the failing test with `tdd`.
- A refactor or cleanup that changes no behavior. There is no outcome to measure, and `code-cleanup` has its own contract.
- A spike whose job is to learn something. Learn first; the spike's result may be the input to an intent.
- A change already described by a reviewed spec that states its problem and outcome. Writing an intent after the fact restates it.
- Deciding for the owner. Phase 6 is a person's decision, and an intent the agent accepted is only a draft with a different label.
- The cost is real: a requester's time across several questions. For a change smaller than that conversation, a sentence in the ticket is enough.
