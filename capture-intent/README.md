# capture-intent

A skill for writing down why a change should exist before anyone writes a spec or code. The requester describes the problem in their own words, the agent asks one question at a time until every part is concrete, and the result is a short intent file committed for the product owner to accept or close.

Every later artifact links back to that file. A design argument can then be settled against the stated goal, and a measure that drifts in production starts the next intent instead of a hallway conversation.

## The shape

1. Find the home, usually an `intent/` folder in the product repository, and name the owner.
2. Hear the problem in the requester's words, without translating it into a solution.
3. Ask until it is concrete: who, what it costs today, what better looks like, how it is measured, what limits it, what is out of scope.
4. Draft from the template. Anything unknown becomes an open question with an owner, never a guess.
5. Read it back and ask what is wrong, not whether it is right.
6. Commit it as `proposed` for the owner. Only the owner accepts or closes it.
7. Link the context check, design, proof and pull request back to it.
8. Revise it on a branch when it changes, and start a new intent when the problem itself moves.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The eight phases, the draft rules, the status lifecycle and the three measures that say whether it is working. |
| `references/template.md` | The intent template and a filled example. |
| `references/evaluation.md` | Scenarios for checking the agent's judgment: a solution with no problem, a missing baseline, pressure to approve, a late change. |

## When it fires

"Write up the intent" · "what problem are we solving" · "before we write the spec" · "a customer asked for X" · a request that arrives as a solution · a feature that met the ticket but not the need · an alert that keeps firing and might need a change

## When it does not

A bug with a clear reproduction already has its intent; write the failing test. A refactor that changes no behavior has no outcome to measure. A spike learns first. A change already covered by a reviewed spec does not need its intent restated, and accepting an intent is never the agent's call.

## Siblings

| Need | Skill |
|---|---|
| The design family's front door, once the intent is accepted | [architect](../architect/) |
| The whole lifecycle from intent to production | [sdlc](../sdlc/) |
| The intent checked against existing rules and contracts | [system-context](../system-context/) |
| The outcome's measures turned into a proof of done | [proof-of-done](../proof-of-done/) |
| Workflows checked against requirements sourced apart from the code | [user-qa](../user-qa/) |
| Claims checked before others read them | [fact-check](../fact-check/) |

## Credit

The flow follows the intent stage of Anthropic's [AI-native SDLC playbook](https://academy.claude.com/courses/ai-native-sdlc-playbook) course: an originator brainstorms with Claude, the result is a committed intent file, and a product owner accepts it. It is restated in this repository's own words. The one-question interview, the draft rules, the read-back and the revision rules are added here.
