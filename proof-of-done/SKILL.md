---
name: proof-of-done
description: "Decide what proves a task is done before starting it, gather that proof by running and using the thing the way a user would, and for expensive changes let something that did not build it do the grading. Use this skill when an agent reports 'done' or 'should work' with no command and no output behind it, when tests and the type check are green but nobody has opened the app, when the same flow is checked by hand a second time, when agents keep guessing which screen or feature is meant, or when someone says 'prove it works', 'show me it works', 'did you actually run it', 'verify this in the app', 'click through it', 'definition of done', 'is this really done'. Covers naming the proof per kind of work, driving the changed flow through the browser, the command line or HTTP, saving the steps as a runnable recipe, a feature map from the names users say to routes and files, and grading by a fresh-context subagent. Not for pinning one behaviour with a failing test, which is tdd, breaking a finished change, which is interrogate, or checking the prose about a change, which is fact-check."
---

# Proof of done

An agent ends a task when the result looks right to it. If nothing it can run has said whether the result is right, the checking falls to whoever reads the report. Done means proven: the proof is named before the work starts, and it is gathered by running and using the thing.

Two symptoms say a task needs this. The report says done, or "should work", with no command and no output behind it. Or the tests are green and the type check is clean, and the first click in the running app shows the feature broken.

Three neighbours do different jobs. `tdd` pins one behaviour with a test seen failing. `interrogate` sends adversaries to break a finished change and keeps only the failures it can reproduce. `fact-check` checks the prose about a change against the code. This skill is about the definition of done for a task, and the evidence that it was met.

## The ladder

Work top to bottom. Most work stops at rung 3. The later rungs have to be earned: rung 4 by checking the same flow a second time, rung 5 by an app too large to hold in your head, rung 6 by a change where a wrong "done" is expensive.

1. Name the proof before starting. One sentence per task: what will be shown, and what good looks like. "All tests pass" is not such a sentence, because it names no behaviour anyone will see. The table below has a starting sentence for each kind of work. If the person asking has not said what good means, state your sentence and let them correct it before the work begins.
2. Run the checks that already exist: the type check, the linter and the tests, on the final tree rather than the tree from three edits ago. They are necessary and not sufficient. They show the code agrees with itself.
3. Use it the way a user would. Start the real app and drive the changed flow through the surface a user touches: the browser, the command line, an HTTP request. Then drive one neighbouring path the change should not have altered. Capture the evidence: the command and its output, the response body, the path of a screenshot you have opened and looked at.
4. Save the recipe once the same flow has been checked twice. Starting the app, signing in and seeding data are discovery costs, and they should be paid once. An executable recipe, such as a script or a browser test, beats a prose one, because prose gets skipped. If your harness has a place for reusable instructions, such as a skill or a custom command, point it at the recipe so the next session runs the same check.
5. Keep a feature map when the app has more features than anyone holds in their head, or when agents keep misidentifying which screen is meant. Each entry gives the names users call the feature, where it appears, its route, its entry file and its verification recipe, so that "the box under the order summary" resolves to one known feature without guessing.
6. Hand the grading to something that did not build it, when a wrong "done" is expensive. A fresh-context subagent, not a fork of the builder's context, gets the task statement, the proof named at rung 1 and access to the running thing. It does not get the builder's reasoning or its report. It reruns the recipe, then walks the parts of the app the change could have touched. A builder checks the feature it just built and looks where it expects success, so its verdict leans toward yes and covers little of the app. If the aim is to break the change rather than confirm it, that is `interrogate`.

## Naming the proof

| Kind of work | What gets shown |
|---|---|
| UI change | The changed flow walked in the running app, every control it added exercised, a screenshot of the end state |
| API change | A real request and its response, plus one failure case |
| Data or report | Every figure traced to the row or query it came from |
| Script or automation | One real example run end to end, with the output it produced |
| Bug fix | The reproduction failing before the fix and passing after, which is `tdd` |
| Refactor | The pinning tests passing before and after |

The same holds for work that is not code. A slide deck is rendered and every slide looked at. A written report has each number traced to its source.

## A worked example

A checkout page gains a discount-code box. The requirement: `SAVE10` takes ten percent off the order.

BEFORE: the agent writes the arithmetic, tests it and reports done.

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { discountedTotal } from "./discount";

test("SAVE10 takes ten percent off", () => {
  assert.equal(discountedTotal(8000, "SAVE10"), 7200);
});
```

The test is sound. Ten percent of 8000 cents is 800, worked out by hand, and the function returns 7200. The feature is still broken, because the page redraws its total only when a quantity changes. A customer who applies the code sees the old total, and nothing in the suite opens the page.

AFTER: the proof was named first. "With two mugs at $40.00 in the cart, applying SAVE10 moves the total on the page from $80.00 to $72.00, and changing the quantity still updates it." The recipe drives the page the way a customer would.

```ts
import { test, expect } from "@playwright/test";

test("applying SAVE10 lowers the total the customer sees", async ({ page }) => {
  await page.goto("/checkout");
  await page.getByLabel("Quantity").fill("2");
  await expect(page.getByTestId("order-total")).toHaveText("$80.00");

  await page.getByLabel("Discount code").fill("SAVE10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByTestId("order-total")).toHaveText("$72.00");
  await page.screenshot({ path: "evidence/checkout-save10.png" });

  await page.getByLabel("Quantity").fill("1");
  await expect(page.getByTestId("order-total")).toHaveText("$36.00");
});
```

Against the page as first built, this fails on the `$72.00` line with the total still reading `$80.00`. The three figures come from the requirement: two mugs are $80.00, ten percent off is $72.00, and one mug at ten percent off is $36.00. They are never computed by calling the code under test, for the reason `tdd` gives about expected values. The last two lines are the neighbouring path. The relative `goto` relies on `baseURL` in the Playwright config.

## The feature map

```ts
type Feature = {
  readonly id: string;
  readonly userNames: readonly string[];
  readonly appearsIn: string;
  readonly route: string;
  readonly entryFile: string;
  readonly recipe: string;
};

export const featureMap: readonly Feature[] = [
  {
    id: "checkout-discount",
    userNames: ["discount code", "promo box", "coupon field"],
    appearsIn: "Checkout, under the order summary",
    route: "/checkout",
    entryFile: "src/checkout/discount-code.ts",
    recipe: "e2e/checkout-discount.spec.ts",
  },
];
```

`agent-context` warns against context that restates the code. The map earns its place because the names users say are not in the code, and it stays honest only if a check reads it. A small test, run from the repository root, that asserts every `entryFile` and `recipe` path exists is enough: it fails the day a file moves and the map is not updated.

## Report

Say what was asked, the proof named at the start, the steps or the command, the evidence it produced, and what was not checked. State the last part plainly, as "not verified: the flow on a narrow screen". If the proof could not be gathered at all, say why and name the closest check you ran instead.

## Where to go next

| Situation | Skill |
|---|---|
| A QA assessment through real user workflows, with customer and data prerequisites | `user-qa` |
| One behaviour to pin with a test seen failing, such as a bug fix | `tdd` |
| The proof holds and the change is risky enough to send adversaries at it | `interrogate` |
| The report or PR description, checked against the code before anyone reads it | `fact-check` |
| Where the pointer to the recipe and the feature map sit among the context an agent loads | `agent-context` |
| A proof run that would send, delete, pay or publish for real | `one-way-doors` |
| A recipe that keeps catching the same failure, to turn into a permanent check | `corrections-to-checks` |
| What good means is unsettled because the behaviour is still being designed | `architect` |

## When NOT to use it

- Throwaway prototype code. A proof pins behaviour you have not chosen yet.
- A change with no runnable surface, such as a type-only change or a renamed internal. Rung 2 is the whole proof. Say so and stop.
- When driving the real app would send real email, take a real payment or write to production. Use a sandbox or stop and ask. `one-way-doors` covers which actions need a human.
- An environment so slow or flaky that one UI run costs more than the change. Name the closest check you can run, and say it is not the real surface.
- Evidence nobody reads. A screenshot that is captured and never looked at is ceremony. Capture less and look at all of it.
