---
name: prune-tests
description: "Judge and prune an existing test suite: find the tests that cannot fail, the ones that repeat another test under a new name, the ones nobody will ever run, and the ones that pass without checking anything, then rank what is safe to remove or rewrite. Use this skill when asked to dedupe or clean up tests, when a suite is slow or noisy and someone asks which tests earn their place, when a test file has far more cases than its feature, when a test was never seen failing, when tests only check that a mock was called, when it.skip or describe.skip has been sitting in the suite for months, or when someone says 'prune the suite', 'are these tests any good', 'find duplicate tests', 'test hygiene', 'why did this test never fail', 'does this test test anything'. Covers the five kinds of weak test (duplicate, overlapping, tautological, dead, low-value), the two-edit check applied to a whole suite, why a regression test added by a fix commit is never pruned on looks alone, and why a prune is a change of its own, reported first and reviewed apart from feature work. Not for writing a new test, which is tdd."
---

# Prune tests

A suite is only as strong as its weakest tests look. Every test that cannot fail still costs run time, still shows up green in the count, and still tells the next reader that the behaviour it names is covered. Pruning is how the count starts meaning something again.

Two symptoms say a suite needs this. A test file has three times as many cases as its feature has behaviours. Or a bug shipped through code that a test with the right name was supposedly covering.

## The five kinds of weak test

1. Duplicate. Same target, same input, same assertion, under a different name, often in another file.
2. Overlapping. Several tests drive one code path with the same class of input. One of them is the coverage; the rest are run time. Different input classes, such as empty, one, many, malformed and the boundary, are not overlap.
3. Tautological. The assertion cannot fail given the setup. It checks a value the test just wrote, compares against an expected value built by calling the code under test, or asserts only that a mock it configured was called the way it was configured.
4. Dead. Skipped with no condition, marked `todo` with no tracker reference, or reading a fixture nothing creates.
5. Low-value. Passes without checking an outcome: it renders and asserts nothing, checks `toBeDefined()` on a value that is always defined, or repeats a precondition every other test already relies on.

## The ladder

Each rung costs more than the one before. Most suites need only the first three; stop when the report stops changing.

1. Inventory. Count tests per file. Files far above their feature's size are where overlap lives.
2. Titles. Find test titles that appear more than once across the suite, then compare the bodies, not just the names.
3. Skips. Grep for unconditional skips (`it.skip`, `describe.skip`, `test.todo`, `xit`) and read each. A skip guarded by an environment check, such as no database or no API key, is fine.
4. Single assertions. Read every test with one assertion in full, including the helpers it calls. A helper may hold the real check. What is left is tautological or low-value.
5. The two-edit check, per suspect. From `tdd`: break the behaviour the test names and see whether it fails; change the internals without changing the result and see whether it passes. A test that survives the break proves nothing. A test that fails on the refactor is pinned to the implementation.
6. Overlap by input class. For each function with five or more tests, sort them by input class and mark the extras within a class.
7. Provenance. Before anything goes on the removal list, run `git log --follow` on the file and blame the test's lines. A test added in a fix commit is a regression guard for a bug that already happened once. Keep it, even when it looks redundant, unless another test is shown to fail on that same bug.

Before calling a test removable, name the test that still covers its behaviour. If you cannot name one, it is not a duplicate.

## What a tautology looks like

The test below passes whatever `applyDiscount` does, because the expected value came from the function under test.

```ts
test("applies the member discount", () => {
  const order = { total: 200, member: true };
  const expected = applyDiscount(order);
  assert.equal(applyDiscount(order), expected);
});
```

Work the expected value out from the requirement instead, so a wrong rate fails it.

```ts
test("takes ten percent off a member's order", () => {
  assert.equal(applyDiscount({ total: 200, member: true }), 180);
});
```

The mock version fails the same way. A test that stubs the repository, calls the service, and asserts the stub was called with the arguments it was set up to expect checks the wiring the test wrote. Assert what a caller could observe: the return value, the error, the state read back.

## Report before changing anything

```
Suite: <n> tests in <m> files at <short sha>

| Kind | Candidates | Action |
| Duplicate | n | merge or remove |
| Overlapping | n | keep the clearest, remove the rest |
| Tautological | n | rewrite to assert an outcome |
| Dead | n | remove, or restore with a guard |
| Low-value | n | rewrite or remove |

<file>:<line> "<title>"  kind, one-sentence reason, what still covers it, action, risk
Kept on purpose: <regression guards that looked redundant, with the commit that added each>
```

Then stop and get agreement. A prune is a change of its own: its own branch and its own pull request, with every removed or rewritten test listed by `file:line` at the top of the description. Never bundle it into feature work, where a reviewer reads it as noise and a lost regression guard goes unnoticed. Run the whole suite before and after, and say in the PR that the counts differ only by the tests you removed.

## Where to go next

| Situation | Skill |
|---|---|
| Writing the test that should have been there, failing first | `tdd` |
| Tests that look fine but you cannot say what input would break the code | `interrogate` |
| A whole family of tests that a type could make unnecessary | `strong-typescript` |
| Tests that need stubs for `fetch` or the clock before they can run | `effects-as-values` |
| The prune PR's description, its counts and its "no coverage lost", checked against the diff | `fact-check` |
| A correction that should become a new check, seen failing before it is trusted | `corrections-to-checks` |

## When NOT to use it

- To get a red suite green. A failing test is a finding about the code first. Skipping it to unblock a merge is the opposite of hygiene.
- On a suite you have not run on the current head. Reading misses tests that are already broken.
- To chase a coverage number. Removing a tautological test can lower coverage while making the suite stronger; say that rather than keep the test.
- Mid-feature. Pruning tests in the same change that alters behaviour makes it impossible to tell a deliberate removal from a lost guard.
- When the tests are slow because of setup, not count. Fix the fixture, not the list.
