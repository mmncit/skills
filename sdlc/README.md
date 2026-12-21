# sdlc

A skill for running the software lifecycle with agents as a chain of committed files: intent, spec, plan, change, evidence, review, release, and the measures that start the next intent. Each phase names what it reads, what it commits, the skill that does it, the agent role that runs it, the moment it starts and the gate that stops it.

It also settles where each piece of guidance lives. Context files hold what a new joiner needs. Skills hold procedures. Agents hold repeated jobs with their own role and fresh context. Hooks and checks hold whatever must be true whether or not an agent follows its instructions.

## The shape

1. Place every rule in the lowest layer that can hold it: hook or check, then agent, then skill, then context file.
2. Walk the nine phases, adopting them one at a time, intent and verification first.
3. Fill six agent roles: researcher, planner, implementer, verifier, reviewer, claims checker. The builder never verifies.
4. Pass context as file paths, and trigger each phase with the lightest reliable mechanism: a person, a command, a hook or a loop.
5. Audit the agents already installed: map each to a role, keep one per role and lens, and name the gaps.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | Where guidance lives, the phase table, the roles and their rules, triggers, and the audit of an existing set of agents. |
| `references/hooks.md` | Tested hook scripts for protected paths, asking before a release, and lint after an edit, with the settings that wire them and the managed setting that locks them. |
| `references/agents.md` | One agent definition per role, with tools, model and standing brief, and how to run reviewers in parallel. |

## When it fires

"Set up an AI-native SDLC" · "which agent should run when" · "we have too many overlapping agents" · "should this be a CLAUDE.md rule, a skill, a hook or an agent" · "add approval gates" · "make Claude ask before deploying" · a builder grading its own work · a rule in a context file that keeps being broken

## When it does not

A one-file fix or a solo prototype does not need nine phases. A team whose release process works should map it onto the table rather than replace it. A hook that enforces taste slows every edit and teaches people to turn hooks off, and adding agents does not fill a phase nobody triggers.

## Siblings

| Need | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| Phase 1, intent captured before a spec | [capture-intent](../capture-intent/) |
| Phase 2, the intent checked against existing rules | [system-context](../system-context/) |
| Phases 4 and 6, a proof named up front and run at the end | [proof-of-done](../proof-of-done/) |
| Phase 5, tests seen failing first | [tdd](../tdd/) |
| Phase 6, adversaries trying to break the change | [interrogate](../interrogate/) |
| Phase 7, PR claims checked against the diff | [fact-check](../fact-check/) |
| Phase 8, actions that cannot be undone kept behind a person | [one-way-doors](../one-way-doors/) |
| A context rule turned into a hook or check | [corrections-to-checks](../corrections-to-checks/) |
| Context files kept short and true | [agent-context](../agent-context/) |
| A checklist advanced across many repositories | [api-first](../api-first/) |

## Credit

The phase chain, the split between context files, skills, hooks and agents, and the use of hooks as approval gates follow Anthropic's [AI-native SDLC playbook](https://academy.claude.com/courses/ai-native-sdlc-playbook) course, restated in this repository's own words. The hook formats follow the Claude Code hooks reference. The six roles, the rule that a builder never verifies, and the audit of installed agents are added here.
