# corrections-to-checks

A skill for turning a correction you keep giving an agent into a check that runs by itself and fails. It decides whether the correction earns a check, states it as a property that is true or false, picks the cheapest mechanism that can fail, sees it fail on the mistake it was written for, wires it in where it runs unasked, and deletes the prose rule it replaces.

A correction given in conversation ends with the conversation, and a line in a context file works only when it is read and followed. A check does not depend on being read. This repository runs one on itself: [scripts/check-skills.mjs](../scripts/check-skills.mjs) is a dependency-free script that turned its prose conventions into failures, and two of its checks exist because the drift they catch had already shipped twice.

## The ladder

1. Decide whether it earns a check: corrected twice, or once at a real cost.
2. State it as a property that is true or false of the repository or the output.
3. Pick the cheapest mechanism that can fail: a type, an existing lint rule, a test through the public interface, a small repository script, a dependency rule, or a harness hook or branch rule that blocks the action.
4. Put the mistake back and see the check go red on it, then restore and see green.
5. Write the failure message to name the rule, the place and the fix.
6. Wire it into the test command and CI, with a local hook for earlier feedback.
7. Delete the prose rule, or shrink it to a pointer at the check.
8. For what is still judgment, use a fresh-context judge with a pinned rubric, advisory only.

Rungs 1 and 2 decide whether there is a check to write, and rungs 3 to 7 are a sequence to finish. Rungs 4 and 6 are the ones that get skipped.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The ladder, how to keep an agent from lowering the bar on its own checks, a context line rewritten as a tested script with the output of its red and green runs, what a text scan misses, and when not to use it. |

No reference files. The skill is self-contained.

## When it fires

The same correction typed in two sessions · a context file stating a rule a recent commit breaks · a bug fixed and verified in one chat that came back · "I keep telling you this" · "stop doing that" · "you did it again" · "make sure this never happens again" · "add this to the rules" · "add a guardrail" · "enforce this" · "turn this into a check" · "why do you keep ignoring CLAUDE.md"

## When it does not

A one-off correction about taste stays in the conversation. A rule that changes every few weeks costs more to keep rewriting as a check than to repeat. A check with false positives teaches people and agents to bypass it, and one too slow for the inner loop belongs in CI only or nowhere. Facts about how to run or deploy the project are context, and a rule a type can make unrepresentable needs no script or test.

## Siblings

| What you are looking at | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| A fact to place: context file, memory, code or nowhere | [agent-context](../agent-context/) |
| One behaviour to pin with a test seen failing | [tdd](../tdd/) |
| A rule a type could make uncompilable | [strong-typescript](../strong-typescript/) |
| A rule sitting in a comment, or a suppression to judge | [no-comments](../no-comments/) |
| Checks that repeat each other or cannot fail | [prune-tests](../prune-tests/) |
| A saved verification recipe that keeps catching the same failure | [proof-of-done](../proof-of-done/) |
| Check files and their config as paths that need a human reviewer | [one-way-doors](../one-way-doors/) |

## Credit

The rule that a correction becomes a deterministic check instead of another line in a rules file is restated in this repository's own words from a talk by Lauren Tan at the AI Engineer conference, as reported in Nate Herk's video [SpaceX Engineer Explains: The New Rules of Building With AI](https://www.youtube.com/watch?v=M7DZS0WnrGA). The list of mechanisms extends the enforcement lists in `agent-context` and `no-comments` in this repository.
