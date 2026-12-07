# agent-context

A skill for writing and keeping true the context a coding agent loads before it reads any code: `AGENTS.md`, `CLAUDE.md` and what they point at, and the memories an agent saves between sessions.

An agent acts on that context every session and cannot tell a current line from a stale one. A missing fact makes it look; a wrong one makes it stop looking.

## The shape

1. Decide where a fact belongs, trying each place in order: nowhere because the code already says it, the code itself as a lint rule, type or test, the context file, or a memory.
2. Write context lines that name the file or symbol, state the trap rather than the rule, and leave out counts, versions and hashes.
3. Write memories one fact at a time, with absolute dates, a reason, and an index line that cannot be confused with another.
4. Audit the store: index integrity, dead references, contradictions, volatile values, duplication and length. Report first; change nothing until the owner agrees.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The four places a fact can live, how to write a context line and a memory, a stale line beside its rewrite, the six-step audit with a one-line index check, and when not to use it. |

No reference files. The skill is self-contained.

## When it fires

A repository with no agent context · "where should I document this" · "remember this" · "save that for next time" · an agent naming a function or flag that no longer exists · a context file so long its last rules are ignored · `CLAUDE.md` and `AGENTS.md` disagreeing · a memory index with lines and no files · "audit my context" · "clean up the memories"

## When it does not

Documentation for people, such as a README or a user guide, has a different reader. What happened in one session belongs in a commit, a PR or a handoff note. A rule nobody can check will rot unnoticed, and a rule the code can enforce belongs in the code.

## Siblings

| What you are looking at | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| The prose about one change, checked against the code | [fact-check](../fact-check/) |
| The deeper business and platform model, reconstructed and checked across repositories | [system-context](../system-context/) |
| Comments, which go stale the same way | [no-comments](../no-comments/) |
| A rule a type could enforce instead | [strong-typescript](../strong-typescript/) |
| A trap that deserves a regression test first | [tdd](../tdd/) |
| A rule that keeps being broken with the line in place | [corrections-to-checks](../corrections-to-checks/) |
| A feature map and the recipe that verifies each feature | [proof-of-done](../proof-of-done/) |

## Credit

The rule against volatile values in context files and the memory fact-check are restated from the CLAUDE.md review and memory audit utilities in [rdf](https://github.com/rfxn/rdf) by R-fx Networks. rdf is GPL v2 licensed, and none of its text is copied here.
