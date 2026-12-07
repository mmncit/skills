# prune-tests

A skill for judging and pruning a test suite that already exists. It finds the tests that cannot fail, the ones that repeat another test under a new name, the skipped ones nobody will run again, and the ones that pass without checking anything, then ranks what is safe to remove or rewrite.

A test that cannot fail still costs run time, still counts as green, and still tells the next reader that its behaviour is covered. Pruning is how the count starts meaning something again.

## The ladder

1. Count tests per file and look at the files far above their feature's size.
2. Find titles that appear more than once, then compare the bodies.
3. Read every unconditional skip.
4. Read every single-assertion test in full, helpers included.
5. Apply the two-edit check from `tdd` to each suspect: break the behaviour, and refactor without changing it.
6. Sort heavily tested functions by input class and mark the extras.
7. Check provenance. A test a fix commit added is a regression guard and stays unless another test is shown to catch the same bug.

Most suites need only the first three rungs. The report comes before any change, and the prune ships as its own pull request.

## Contents

| File | What it is |
|---|---|
| `SKILL.md` | The five kinds of weak test, the ladder, a tautological test beside its rewrite, the report, and when not to use it. |

No reference files. The skill is self-contained.

## When it fires

"Dedupe the tests" · "prune the suite" · "are these tests any good" · "test hygiene" · a test file with far more cases than its feature · tests that only check a mock was called · `it.skip` left in for months · high coverage with bugs still shipping · a test nobody has seen fail

## When it does not

A red suite needs its failures understood, not skipped. A suite not yet run on the current head will hide tests that are already broken. Coverage is not the goal, and a prune can lower it while making the suite stronger. Pruning in the same change as a behaviour change makes a lost guard look deliberate. Slow tests caused by setup need the fixture fixed, not the list cut.

## Siblings

| What you are looking at | Skill |
|---|---|
| The design family's front door | [architect](../architect/) |
| Writing the test that should exist, failing first | [tdd](../tdd/) |
| Code you cannot yet say how to break | [interrogate](../interrogate/) |
| Tests a type could make unnecessary | [strong-typescript](../strong-typescript/) |
| Tests that need stubs before they can run | [effects-as-values](../effects-as-values/) |
| The prune PR's counts and "no coverage lost", checked against the diff | [fact-check](../fact-check/) |
| A repeated correction to turn into a check seen failing | [corrections-to-checks](../corrections-to-checks/) |

## Credit

The five kinds of weak test and the verify-before-flagging rule are restated from the test-dedup utility in [rdf](https://github.com/rfxn/rdf) by R-fx Networks. rdf is GPL v2 licensed, and none of its text is copied here. The two-edit check is from this repository's `tdd`.
