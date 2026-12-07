---
name: agent-context
description: "Write and keep true the context a coding agent loads before it reads any code: AGENTS.md, CLAUDE.md and the files they point at, and the memories an agent saves between sessions. Use this skill when a repository has no agent context and needs one, when deciding whether a fact belongs in a context file, in a memory, in the code, or nowhere, when about to save a memory, when an agent keeps acting on something that stopped being true (a renamed function, a removed flag, an old version number), when a context file has grown long enough that rules at the bottom stop being followed, when the memory index has lines with no file behind them, or when someone says 'remember this', 'save that for next time', 'audit my context', 'clean up the memories', 'is this AGENTS.md still accurate', 'where should I document this'. Covers the four places a fact can live and the test that picks one, what a context line and a memory each need to stay checkable, and the audit for a context store: index integrity, dead references, contradictions, volatile values, duplication and length. Not for the prose about one change, such as a PR description, which is fact-check."
---

# Agent context

Whatever loads before the code gets acted on as fact, every session, by an agent that has no way to tell a current line from one written six months ago. A stale context line is worse than a missing one: a missing fact makes the agent look, a wrong one makes it stop looking.

Two symptoms say the context needs this. An agent confidently names a file, flag or function that no longer exists. Or a rule near the bottom of a long context file keeps getting ignored while the ones at the top are followed.

## Where a fact belongs

Four places, tried in this order. The first one that fits wins.

1. Nowhere. The code, the types, the tests or the git history already say it. Do not restate the directory layout, the package scripts, or a fix that the log records.
2. The code. A rule a linter, a type or a test can enforce belongs there, where breaking it fails a build instead of relying on someone to read a paragraph. `corrections-to-checks` is the procedure for moving a rule there.
3. The context file (`AGENTS.md`, with `CLAUDE.md` as a symlink or a pointer to it). True of this repository, needed by anyone who works in it, stable for months: how to run and test it, the traps that have already caused a bug, conventions that differ from the defaults.
4. A memory. True of the person or the setup rather than the code, and needed again in a later session: which account sees which repository, an incident and how to recognise it, a decision and why it was made, a pointer to a dashboard or a ticket.

If a fact is true of one repository and a contributor without your memory would need it, it belongs in that repository's context file, not in a memory.

## Writing a context line

- Name the thing. "Middleware lives in `proxy.ts`, not `middleware.ts`" can be checked in a second; "follow the framework's conventions" cannot be checked at all.
- Write the trap, not the rule. "`fetch` does not reject on a 500; this shipped a toast that said saved" is remembered. "Check `res.ok`" is skimmed.
- Leave volatile values out. Line counts, test counts, version numbers, commit hashes and "currently" claims are wrong within weeks. Point at where the value lives instead: "the version is in `package.json`".
- Keep it short. Past a few hundred lines, agents skim and the rules at the end stop being followed. Prune whenever you add.

The same line before and after:

```
In phase 3 we migrated 14 routes to the new client (v2.4) and all 212 tests pass.
```

```
Every route calls services through `lib/clients/`. A direct `fetch` to another service bypasses the retry and the schema check in `lib/clients/request.ts`.
```

The first is a status report that went stale the day after it was written. The second names a rule, the file that enforces it, and why it matters.

## Writing a memory

- One fact per memory, with a one-line description written for recall: the words someone would have in mind when they need it.
- Absolute dates. "Last week" means nothing a month later.
- For a decision or a correction, say why, and how to apply it next time.
- Check for an existing memory on the same fact and update it instead of adding a second.
- Keep the index (`MEMORY.md` in Claude Code) to one short, distinct line per memory. Two hooks that read alike get the wrong memory recalled.

Do not save what a tool returned, what the repository already records, or what only mattered to the current conversation.

## The audit

Run it when an agent acts on something untrue, when the context grows, or on a schedule. Report first and change nothing until the owner agrees, because a deleted memory cannot be recovered.

1. Index integrity. Every index line points at a file that exists, and every memory file has an index line.
2. Dead references. Every path, function, flag, environment variable and script a context line or memory names still resolves (`git grep -n`). This is the highest-value step; do every one rather than sampling.
3. Contradictions. A memory that disagrees with the context file, or two memories that disagree. The context file wins for how the code works; for an account or a decision, check the source before trusting either.
4. Volatile values. Versions, counts and hashes, rewritten as pointers or dated.
5. Duplication. The same fact in a context file and a memory, or in two memories. Keep one.
6. Length. A context file past a few hundred lines gets specific cuts, named line by line, not a general warning.

For the index check, a set difference is enough:

```bash
comm -3 <(grep -oE '\]\([^)]+\.md\)' MEMORY.md | sed 's/^](//; s/)$//' | sort -u) \
        <(ls | grep -v '^MEMORY.md$' | sort)
```

The first column is index lines with no file; the second is files with no index line. Empty output means the index is whole.

## Where to go next

| Situation | Skill |
|---|---|
| The prose about one change, such as a PR description or a report, checked against the code | `fact-check` |
| Business rules and platform relationships reconstructed from code across repositories | `system-context` |
| Comments in the code, which go stale the same way context lines do | `no-comments` |
| A rule in the context file that a type could enforce instead | `strong-typescript` |
| A trap worth writing down that deserves a regression test first | `tdd` |
| A rule that keeps being broken with the line in place, turned into a check that fails | `corrections-to-checks` |
| A map of the app's features in the words users say, with the recipe that verifies each | `proof-of-done` |

## When NOT to use it

- For documentation people read, such as a README or a user guide. Those are written for a different reader and change on a different schedule.
- To record what happened in a session. That is a commit message, a PR description or a handoff note, not standing context.
- As a place for rules nobody can check. If a line cannot be verified against the code or the setup, it will rot without anyone noticing; cut it or make it checkable.
- When the code can enforce the rule. A failing build beats a paragraph every time.
