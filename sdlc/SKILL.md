---
name: sdlc
description: "Run the software lifecycle with agents as a chain of committed artifacts, from intent to production and back, with the right agent role, context and gate at each phase. Use when someone says 'set up an AI-native SDLC', 'what is the workflow from idea to production', 'which agent should run when', 'orchestrate our subagents', 'we have too many overlapping agents', 'group our agents by role', 'should this be a CLAUDE.md rule, a skill, a hook or an agent', 'add approval gates', 'block edits to protected paths', 'make Claude ask before deploying', 'run the formatter after every edit', 'write a verifier subagent', or when agents are invoked ad hoc with whatever the session happens to hold, the agent that built a change is also the one judging it, three reviewers check the same thing while no phase checks the intent, or a policy written in a context file keeps being ignored. Maps each phase to its input and output files, skill, agent role, trigger and gate, and gives verified hook and agent-definition templates. Not for a one-file fix, a solo prototype, or replacing a team's existing release process without its owners."
---

# SDLC

An AI-native lifecycle is a chain of files. Each phase reads the artifact the last one committed and commits its own: an intent, a spec, a plan, a change with its tests, review findings, a release, and the measures that start the next intent. Agents do the work inside a phase; people decide at the few points that are expensive to reverse. Because every handoff is a file, each agent starts in a fresh context with exactly what it needs, and nobody depends on what one long session remembers.

Two symptoms call for this skill. Agents get invoked whenever someone thinks of them, carrying whatever the session holds, so the same check runs three times while the intent is never checked at all. Or a rule that must hold, such as never editing a migration, lives as a sentence in a context file and gets broken anyway.

Most teams should adopt it phase by phase, starting with intent and verification, which are the two most often missing. A team that already has a release process keeps it and maps it onto the table below.

## Where guidance lives

Decide this first, for every rule and procedure the team wants agents to follow. Try the rows bottom to top: the lowest layer that can hold the rule wins.

| Layer | What goes there | Skill |
|---|---|---|
| Context file (`AGENTS.md`, `CLAUDE.md`) | Commands, conventions and known traps a new joiner needs on day one. Under a page. | `agent-context` |
| Skill | A procedure applied the same way every time, loaded only when its task comes up. | this repository |
| Agent | A repeated job with its own role, tools and fresh context. | this skill, [references/agents.md](references/agents.md) |
| Hook or check | Anything that must hold whether or not the agent follows its instructions. | `corrections-to-checks`, [references/hooks.md](references/hooks.md) |

Context files and skills are advice. A rule that must hold moves down to a hook, a type, a lint rule or a test, and the prose shrinks to a pointer at it.

## The phases

| Phase | Reads | Commits | Skill | Agent role | When it runs | Gate |
|---|---|---|---|---|---|---|
| 1. Intent | A conversation, ticket or alert | `intent/*.md` | `capture-intent` | none, interactive | A new request or a measure out of range | The owner accepts |
| 2. Context check | The intent | Conflicts with existing rules | `system-context` | researcher | After the intent is accepted | |
| 3. Design | Intent, conflicts | A spec and design notes | `architect`, `arena` when contested | planner | After the context check | A person approves shapes that are expensive to reverse |
| 4. Plan | The spec | A plan with steps and the proof each needs | `proof-of-done` | planner | After design | |
| 5. Build | The plan | A branch with code and tests | `tdd` | implementer | Plan approved | Hooks on protected paths, formatter and lint |
| 6. Verify | Branch, plan, intent | Evidence that it works | `proof-of-done`, `user-qa`, `interrogate` | verifier | The implementer says it is done | |
| 7. Review | Diff, intent, evidence | Findings, PR text checked | `fact-check` | reviewers, claims checker | Before a PR leaves draft | Required checks pass |
| 8. Release | The approved PR | A deploy | `one-way-doors` | none | Merge, then a separate decision | A person approves production |
| 9. Measure | Production measures from the intent | A new intent when one leaves its range | `capture-intent` | researcher | On a schedule or an alert | |

A phase may be skipped only by saying so in the next artifact: a bug fix can start at phase 5 with its reproduction as the intent.

## The roles

Six roles cover the agent work. The full definitions, with tools, model and the brief each one receives, are in [references/agents.md](references/agents.md).

| Role | Writes code | Gets as context | Never |
|---|---|---|---|
| researcher | no | The question and the paths to read | Recommends a fix |
| planner | no | Intent, spec, the relevant code | Writes the code |
| implementer | yes | The plan and its proof targets | Judges its own work done |
| verifier | no, only scratch files | Branch, plan, intent, how to run it | Sees the implementer's reasoning |
| reviewer | no | The diff and the intent | Reviews outside the diff |
| claims checker | no | The PR text and the diff | Takes a summary as evidence |

Three rules keep the roles honest:

- The agent that built something never verifies it. A verifier gets the artifacts, not the builder's explanation, because an explanation carries the builder's blind spots with it.
- Context is passed as file paths, not as a summary written by the orchestrator. A summary drops what its writer thought unimportant, which is where the bugs are.
- One agent per role per scope. Two general reviewers with different names produce two reports to reconcile and no new coverage. A second reviewer earns its place by having a different lens, such as security or infrastructure, and runs in parallel with the first, with one agent merging their findings.

## Orchestrating them

Something has to decide that a phase starts. Pick the lightest trigger that is reliable:

1. A person, reading the table. Enough for a small team, and where everyone should start.
2. A command or skill that runs one phase and names the next, such as `capture-intent` ending by addressing the owner.
3. A hook, for the moments that must never be missed: a formatter after every edit, a protected path refused before the edit, a deploy command that asks first. See [references/hooks.md](references/hooks.md).
4. A loop or scheduled run for phase 9 and for work spread across many repositories, one fresh context per unit of work with state in a file, as `api-first` does for its checklist.

An orchestrator holds the table and the file paths, never the work itself. When it starts doing a phase's work in its own context, it has become a long session again.

## Auditing an existing set of agents

Most setups grow agents from several sources: personal files, team files, plugins. Before adding one, list what is installed and map each to a role:

1. List every agent with its source, description, tools and model.
2. Put each in one role from the table, or mark it as a domain specialist, such as a design or infrastructure reviewer.
3. Mark duplicates: same role and same lens, often the same file installed twice from different sources. Keep one; a personal file with the same name as a plugin's agent hides the plugin's.
4. Mark gaps: a phase with no role filled, most often the verifier or the claims checker.
5. Check each description says when to use it, since that sentence is what drives automatic delegation, and that each agent's tools match its role: only the implementer edits.

## Where to go next

| Need | Skill |
|---|---|
| The design family's front door, and phase 3 | `architect` |
| Phase 1, intent captured before a spec | `capture-intent` |
| Phase 2, intent checked against existing rules | `system-context` |
| Phases 4 and 6, the proof named up front and run at the end | `proof-of-done` |
| Phase 5, a test seen failing before the change | `tdd` |
| Phase 6, adversaries trying to break the change | `interrogate` |
| Phase 7, claims in the PR checked against the diff | `fact-check` |
| Phase 8, actions that cannot be undone kept behind a person | `one-way-doors` |
| A rule in a context file turned into a hook or check | `corrections-to-checks` |
| Context files kept short and true | `agent-context` |
| A checklist advanced across many repositories in a loop | `api-first` |

## When NOT to use it

- A one-file fix or a solo prototype. Nine phases for a change one person can hold in their head is ceremony.
- A team with a release process that works. Map it onto the phases and fill gaps; replacing it needs its owners, not a skill.
- Hooks for preferences. A hook that blocks on taste makes every edit slower and teaches people to disable hooks. Hooks are for rules that must hold.
- More agents as the answer to a missing phase. An agent nobody triggers at the right moment adds a file, not coverage.
- Project hooks can be turned off locally. A rule that must hold for everyone belongs in managed settings or in a server-side check such as branch protection, not only in a repository's settings file.
