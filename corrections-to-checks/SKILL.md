---
name: corrections-to-checks
description: "Turn a correction you keep giving an agent into a check that runs by itself and fails, instead of another line in a rules file that nothing enforces. Use this skill when you have typed the same correction in two sessions, when a context file states a rule that a recent commit breaks, when a bug that was fixed and verified in one chat comes back in a later change, or when someone says 'I keep telling you this', 'stop doing that', 'you did it again', 'make sure this never happens again', 'add this to the rules', 'add a guardrail', 'enforce this', 'turn this into a check', 'why do you keep ignoring CLAUDE.md'. Covers deciding whether a correction earns a check, stating it as a property that is true or false, picking the cheapest mechanism that can fail (a type, an existing lint rule, a test, a repository script, a dependency rule, a hook), seeing it fail, a failure message that names the fix, wiring it into the test command or CI, and deleting the prose rule. Not for deciding where a fact belongs, which is agent-context, or for writing one test for one behaviour, which is tdd."
---

# Corrections to checks

A correction given in conversation lasts until the conversation ends. Written into a context file it lasts longer, and it still works only when the agent reads it and follows it. A check that runs without being asked and fails is the only form that does not depend on being read.

Two symptoms say a correction needs this. You have typed the same correction in two sessions. Or the context file states a rule that a recent commit breaks.

## The ladder

Work top to bottom. Rungs 1 and 2 decide whether there is a check to write. From there, rungs 3 to 7 are a sequence to finish and not a place to stop: a check left at rung 3 has never been seen failing, and one left at rung 5 runs only when someone remembers it. Rung 8 is the fallback for what rung 2 turns away.

1. Decide whether it earns a check. A correction made twice does, and so does one made once at a real cost, such as a bug that shipped. A one-off preference for one task stays in the conversation.
2. State the correction as a property that is true or false of the repository or of the output. No direct `fetch(` outside `lib/clients/`. Every route handler returns a `Result`. The displayed total equals the line items minus the discount. If it cannot be stated that way it is not checkable yet: it stays a context line, written the way `agent-context` describes, or it goes to rung 8.
3. Pick the cheapest mechanism that can fail, trying them in this order. A type that makes the wrong thing uncompilable (`strong-typescript`). A lint rule that already exists, switched on or configured, such as a restricted import or restricted syntax. A test through the public interface (`tdd`). A small dependency-free repository script for structural rules: file placement, naming, a forbidden call. A dependency rule for import direction. A hook in the agent harness or a server-side rule such as branch protection, for process rules such as never editing an applied migration or never pushing to the default branch.
4. See it fail. Put the mistake back, run the check, confirm it goes red on that mistake, restore, confirm green. A check never seen failing may be one that cannot fail, the tautological kind that `prune-tests` exists to remove.
5. Make the failure message do the teaching. The reader of a failed check is usually an agent in the middle of a task. The message names the rule, the place and the fix. It is the old context line, delivered at the moment it applies.
6. Wire it in where it runs without being asked: the test command and CI, with a pre-commit or pre-push hook for earlier feedback. A local git hook is not installed by a clone and can be skipped, so CI is the copy that counts. A check someone has to remember to run is a rule again.
7. Delete the prose rule, or shrink it to a pointer at the check. Two copies drift apart, which is the duplication the audit in `agent-context` looks for.
8. For what is still judgment, such as tone or whether a design is good, the last resort is a judge with a fresh context and a rubric pinned in a file. It costs a model run every time and is not deterministic, so treat its verdict as advisory and keep it out of the blocking path.

Rungs 4 and 6 are the ones that get skipped, and a fix that was only looked at inside one session skips both. The agent ran the thing once and reported that it worked, and nothing committed will notice when a later change undoes the fix.

## Protecting the checks

An agent under pressure to finish lowers the bar before it fixes the code: a `.skip`, a suppression with the excuse written in a comment beside it, a threshold turned down, an edit to the check itself. Read the diff for those before trusting a green run, as the lowered-bar read in `tdd` describes, and judge each suppression the way `no-comments` does. Changes to check files and their configuration are a path that needs a human reviewer; `one-way-doors` covers path rules for review.

## A context line turned into a check

BEFORE, the rule as a line in the context file:

```
Do not call `fetch` directly. Use the clients in `lib/clients`.
```

AFTER, the same rule as a script. The scan is a pure function over `{ path, text }` values, so it can be tested with plain strings. It returns problems as data, and `explain` turns one into the message an agent will read.

```ts
export type Source = { readonly path: string; readonly text: string };
export type Problem = { readonly path: string; readonly line: number };

const directFetch = /(?<![\w$.])fetch\(/;

export const directFetchProblems = (sources: readonly Source[]): readonly Problem[] =>
  sources
    .filter(({ path }) => !path.startsWith("lib/clients/"))
    .flatMap(({ path, text }) =>
      text.split("\n").flatMap((code, index) => (directFetch.test(code) ? [{ path, line: index + 1 }] : [])),
    );

export const explain = ({ path, line }: Problem): string =>
  `${path}:${line}: direct fetch( outside lib/clients/. Call the service through a client in lib/clients/, which adds the retry and the schema check.`;
```

The shell around it reads the files, prints each problem and sets the exit code. It holds no decisions.

```ts
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { directFetchProblems, explain } from "./direct-fetch.ts";

const sources = ["app", "lib"].flatMap((dir) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => ({ path: join(dir, file), text: readFileSync(join(dir, file), "utf8") })),
);

const problems = directFetchProblems(sources);
for (const problem of problems) console.error(explain(problem));
if (problems.length > 0) process.exit(1);
console.log(`ok  ${sources.length} files, no direct fetch( outside lib/clients/`);
```

The test gives the scan one allowed call, two lookalikes and one real violation, with the expected problem written by hand.

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { directFetchProblems } from "./direct-fetch.ts";

test("flags a direct fetch outside lib/clients and nothing else", () => {
  const problems = directFetchProblems([
    { path: "lib/clients/request.ts", text: "export const request = (url: string) => fetch(url);" },
    { path: "app/orders/route.ts", text: "const order = await ordersClient.fetch(id);\nconst again = refetch();\nconst res = await fetch(url);" },
  ]);
  assert.deepEqual(problems, [{ path: "app/orders/route.ts", line: 3 }]);
});
```

Rung 4, as it went on a small fixture tree under Node 24, which runs `.ts` files directly. The type check needs `allowImportingTsExtensions`, because the imports name `.ts` files. The script printed `ok  3 files, no direct fetch( outside lib/clients/`. Swapping a route's `ordersClient.fetch(id)` back to a direct `fetch(` made it exit 1 with the line below, and restoring the route brought `ok` back. The test was broken on purpose as well: with the lookbehind taken out of the pattern, it failed and reported lines 1 and 2 beside line 3.

```
app/orders/route.ts:4: direct fetch( outside lib/clients/. Call the service through a client in lib/clients/, which adds the retry and the schema check.
```

For rung 6 the script runs from the `test` script in `package.json`, after the unit tests, and `npm test` exited 1 on the same mistake. For rung 7 the context line is deleted.

A text scan has limits. On the same tree it passed an alias (`const get = fetch`) and `globalThis.fetch(`, and it flagged a string that only mentioned `fetch(url)`, which is why the shell reads `app` and `lib` and leaves out the folder holding the check's own test. The path test assumes forward slashes, so on Windows the separators need normalising before it runs. ESLint's `no-restricted-globals`, switched off for `lib/clients/`, flagged the alias and ignored the string on the same cases written as JavaScript, and with its `checkGlobalObject` option on it flagged `globalThis.fetch(` as well. Where a lint rule or a type fits, use it, and keep the script for rules nothing else can express.

## Where to go next

| Situation | Skill |
|---|---|
| Deciding whether something is a rule at all, or a fact about the project that belongs in a context file | `agent-context` |
| The check is a test of one behaviour, written first and seen failing | `tdd` |
| A rule a type can make uncompilable, so nothing has to run | `strong-typescript` |
| A rule sitting in a code comment where nothing checks it, or a suppression to judge | `no-comments` |
| Checks that have piled up until some repeat each other or cannot fail | `prune-tests` |
| A saved verification recipe that keeps catching the same failure and should become a permanent check | `proof-of-done` |
| Check files and their configuration, as paths that need a human reviewer | `one-way-doors` |

## When NOT to use it

- A one-off correction about taste in a single task. It stays in the conversation.
- A rule that changes every few weeks. Rewriting the check each time costs more than repeating the correction.
- A check with false positives. It teaches people and agents to bypass it, which is worse than the line it replaced. Fix it or remove it.
- A check too slow for the inner loop. It belongs in CI only, or nowhere.
- Facts about how to run or deploy the project. Those are context and not rules, and `agent-context` places them.
- A rule a type can make unrepresentable. It needs no script and no test.
