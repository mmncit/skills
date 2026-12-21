# proof-of-done

A skill for deciding what proves a task is done before starting it, then gathering that proof by running and using the thing the way a user would. For a change where a wrong "done" is expensive, a fresh-context agent that did not build the work does the grading.

An agent ends a task when the result looks right to it. Green tests and a clean type check show the code agrees with itself, and are silent on whether the feature works for the person using it. Without a proof, the checking falls to whoever reads the report.

## The ladder

1. Name the proof before starting: what will be shown and what good looks like, in one sentence per task.
2. Run the checks that already exist, the type check, the linter and the tests, on the final tree. Necessary and not sufficient.
3. Use it the way a user would: drive the changed flow and one neighbouring path through the browser, the command line or HTTP, and capture the evidence.
4. Save the recipe as a script or a browser test once the same flow has been checked twice.
5. Keep a feature map, from the names users say to the route, entry file and recipe, when agents keep guessing which screen is meant.
6. Hand the grading to a fresh-context subagent that gets the task and the proof, and not the builder's report.

Most work stops at rung 3. Each later rung has to be earned.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The ladder, a table of what gets shown for each kind of work, a checkout example where a sound unit test passes while the page stays broken, beside the browser test that catches it, the feature map as typed data with the test that keeps it from rotting, the report, and when not to use it. |

No reference files. The skill is self-contained.

## When it fires

A report that says done or "should work" with no command and no output behind it · green tests and a clean type check with nobody having opened the app · a UI or API change about to be handed back unexercised · the same flow checked by hand a second time · agents guessing which screen or feature is meant · "prove it works" · "show me it works" · "did you actually run it" · "verify this in the app" · "click through it" · "definition of done" · "is this really done"

## When it does not

Throwaway prototype code has no behaviour worth pinning yet. A change with no runnable surface is proven by the existing checks alone. When driving the real app would send real email, take a payment or write to production, use a sandbox or stop. In an environment so slow or flaky that one UI run costs more than the change, name the closest check and say it is not the real surface. Evidence nobody reads is ceremony, so capture less and look at all of it.

## Siblings

| What you are looking at | Skill |
|---|---|
| A QA assessment through real user workflows, with customer and data prerequisites | [user-qa](../user-qa/) |
| The design family's front door, and what to do when "good" is not settled yet | [architect](../architect/) |
| One behaviour to pin with a test seen failing | [tdd](../tdd/) |
| A finished change to attack rather than confirm | [interrogate](../interrogate/) |
| The report or PR description, checked against the code | [fact-check](../fact-check/) |
| Where the recipe pointer and the feature map sit among an agent's context | [agent-context](../agent-context/) |
| A proof run that would send, delete, pay or publish for real | [one-way-doors](../one-way-doors/) |
| A recipe that keeps catching the same failure | [corrections-to-checks](../corrections-to-checks/) |
| Where proof sits in the lifecycle, and which agent runs it | [sdlc](../sdlc/) |

## Credit

The three rules behind this skill, that done needs a proof named in advance, that the proof is the product used the way a user would use it, and that whatever built the work does not grade it, are restated in this repository's own words from Nate Herk's video [SpaceX Engineer Explains: The New Rules of Building With AI](https://www.youtube.com/watch?v=M7DZS0WnrGA). The video takes them from the Claude Code documentation, Anthropic's engineering team and other engineers, and describes the feature map as the practice of Lauren Tan's team. The checkout example is modelled on an experiment the video describes.
