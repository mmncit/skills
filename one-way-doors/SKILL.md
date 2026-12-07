---
name: one-way-doors
description: "Decide what an agent, an automation or a code path may do without a person by asking whether the action can be undone: two-way doors run on automated checks, and one-way doors (a send, a delete, a payment, a publish) wait for a person or stay closed. Use this skill when an agent or script holds a credential that can email customers, delete data, charge a card or deploy, and only its prompt says when; when choosing an agent's tools and permissions; when every change gets the same review whether it fixes copy or drops a column; or when someone asks 'is this reversible', 'can we undo this', 'what should need approval', 'human in the loop', 'guardrails for the agent', 'should the agent be allowed to delete', 'what needs a human review', 'blast radius'. Covers the test for a one-way door, swapping it for a two-way one, removing the capability, a typed approval gate where an unapproved one-way effect does not compile, caps on approvals, and review required by path. Not for design-time shapes that are expensive to reverse, such as a persisted format or a public API, which is architect."
---

# One-way doors

When changes arrive faster than anyone can read them, review attention is the scarce resource, so spend it by reversibility. An action that can be undone is a two-way door, and automated checks can be trusted with it: a wrong label on a button is corrected in the next commit. An action that cannot be undone is a one-way door, and it waits for a person or is not available at all: a table that was dropped stays dropped.

Two symptoms say the doors have not been sorted. An agent or automation holds a credential that can send, delete, pay or publish, and only its prompt says when. Or every change gets the same review, so a migration that drops a column gets the same skim as a copy fix.

## What counts as a one-way door

One test: once it has run, can you put things back with what you hold? If you cannot, because someone outside now holds the message, the money has moved or the data is gone, it is a one-way door. Something people only saw and you then corrected, such as a typo on a live page, is still two-way.

- Sending: email, SMS, push, a webhook to a third party. The recipient holds a copy you cannot reach.
- Deleting: rows, files, buckets, branches, rewritten history.
- Paying: charges, refunds, payouts. A refund is a second event the customer also sees, so it does not undo the charge.
- Publishing: posts, package releases, a DNS change. A deploy counts only when it cannot be rolled back, and a rollback counts only once someone has exercised it.
- A migration that drops data, and revoking a credential that something else still depends on.

Blast radius is part of the test. One message to a test inbox and one to the whole list are different doors, and so are deleting a scratch file and emptying a bucket. An undo counts only if someone has exercised it. "Restorable from a backup" that nobody has test-restored is a one-way door with a hopeful label.

## The ladder

Work top to bottom. Rungs 1 to 3 need no application code and cover most agent setups, and most should stop there. Rungs 4 to 6 are for systems you build.

1. Write the list for this system. Every effect the agent, automation or change can cause, each marked one-way or two-way. Keep it in the repository, where a check can read it, and not in someone's memory.
2. Swap the one-way action for a two-way one where one exists. Archive or soft-delete for delete, a draft for send, a staged or flagged release for publish, authorise for capture, a dry run first, expand then contract for a migration.
3. Remove the capability. The agent's tools and credentials do not include the one-way action: a role without the delete permission, a narrower API key scope, a tool allowlist. A deny at the permission layer holds whether or not the agent follows its prompt.
4. Gate what remains in the types. The pure core returns effect descriptions as values, as `effects-as-values` shows. An exhaustive classifier marks each kind one-way or two-way, so a new kind cannot be added without classifying it. The interpreter in the shell takes a two-way effect directly and a one-way effect only inside an `Approved` brand that the approval boundary alone can mint, the branding move from `strong-typescript`. An unapproved one-way effect goes on a queue as data a person can be shown.
5. Cap the blast radius of what gets approved. A recipient ceiling, an amount limit, a first batch before the rest, and an idempotency key derived from the intent so a retry cannot send twice. `architect` covers the three outcomes of a remote write that make the key necessary.
6. Match review to the door. Changes on two-way paths merge on automated checks. A diff that touches a one-way path requires a human reviewer: the send module, the migrations, the payment code, and whatever guards the gates: the door list, the permission config, and the checks with their configuration. Encode that as a path rule the merge is blocked on, such as a code owners entry that the branch's merge rules require, and not as a habit.

## What the gate looks like

Before: an agent can call this as a tool. The decision, the delete and the send are one function, so nothing can stand between them.

```ts
export async function tidyWorkspace(workspaceId: string): Promise<void> {
  const files = await storage.list(workspaceId);
  for (const file of files) {
    if (file.idleDays > 90) await storage.delete(file.id);
  }
  await mailer.sendToAll(workspaceId, "Your workspace was tidied");
}
```

After: the core returns what it wants done, and it asks for an archive where it used to delete, which is rung 2. `deleteFile` stays in the union for the erasure that has to be real. The classifier sorts each effect, and the compiler checks the sorting. Add a fourth arm to `Effect` and `reversibility` stops compiling at the `never` line. Until someone adds its kind to `TwoWay`, the types treat the new arm as one-way, and returning `deleteFile` under `door: "twoWay"` does not compile either.

```ts
export type Effect =
  | { readonly kind: "archiveFile"; readonly fileId: FileId }
  | { readonly kind: "deleteFile"; readonly fileId: FileId }
  | { readonly kind: "sendCampaign"; readonly campaignId: CampaignId; readonly recipients: number };

export const planTidy = (workspace: Workspace): readonly Effect[] => [
  ...workspace.files
    .filter((file) => file.idleDays > 90)
    .map((file): Effect => ({ kind: "archiveFile", fileId: file.id })),
  { kind: "sendCampaign", campaignId: workspace.tidyNotice, recipients: workspace.memberCount },
];

export type TwoWay = Extract<Effect, { kind: "archiveFile" }>;
export type OneWay = Exclude<Effect, TwoWay>;

type Sorted =
  | { readonly door: "twoWay"; readonly effect: TwoWay }
  | { readonly door: "oneWay"; readonly effect: OneWay };

export const reversibility = (effect: Effect): Sorted => {
  switch (effect.kind) {
    case "archiveFile":
      return { door: "twoWay", effect };
    case "deleteFile":
    case "sendCampaign":
      return { door: "oneWay", effect };
    default: {
      const unreachable: never = effect;
      return unreachable;
    }
  }
};
```

The approval boundary is the only place an `Approved` value is made. `run` is the interpreter, and its parameter type is the gate. `Result`, `ok` and `err` are the ones from `effects-as-values`, and `Outcome` stands for the three outcomes `architect` gives a remote write: done, failed and unknown.

```ts
declare const approved: unique symbol;
export type Approved<E extends OneWay> = E & { readonly [approved]: true };

export type Decision = { readonly verdict: "approve" | "decline"; readonly by: UserId };
export type Refusal = { readonly kind: "declined" } | { readonly kind: "overCeiling"; readonly ceiling: number };
const recipientCeiling = 500;

export const approve = <E extends OneWay>(effect: E, decision: Decision): Result<Approved<E>, Refusal> => {
  if (decision.verdict === "decline") return err({ kind: "declined" });
  if (effect.kind === "sendCampaign" && effect.recipients > recipientCeiling)
    return err({ kind: "overCeiling", ceiling: recipientCeiling });
  return ok(effect as Approved<E>);
};

export declare const run: (effect: TwoWay | Approved<OneWay>) => Promise<Outcome>;

export const dispatch = async (effect: Effect): Promise<Outcome | { readonly kind: "queued" }> => {
  const sorted = reversibility(effect);
  if (sorted.door === "twoWay") return run(sorted.effect);
  await enqueueForApproval(sorted.effect);
  return { kind: "queued" };
};
```

`run({ kind: "deleteFile", fileId })` is a compile error, and so is `run(sorted.effect)` in the `oneWay` branch: the compiler reports that the `[approved]` property is missing. The same effect compiles once `approve` has returned it in an `ok`. The ceiling is checked after the person says yes, so an approval cannot widen it.

The brand's key is a `unique symbol` the module does not export. A string key such as `__brand` is enough to brand a primitive, as `strong-typescript` does, but an object literal can carry one, so a brand on an object needs the symbol. A cast to `Approved` elsewhere would still forge one, so keep the single `as` in `approve`, straight after its checks, and put this file on the rung 6 path list.

The types prove that `approve` ran. They do not prove a person said yes. `Decision` is a plain object here, so code that builds its own `{ verdict: "approve", by }` gets through, and one yes can be spent on a different effect. Build a `Decision` in one place only, the parser where the person's answer enters, and have it carry the id of the effect it answers so `approve` can compare the two. The gate also covers only code that goes through `run`. It does nothing about a credential the agent can reach some other way, which is why rung 3 comes first.

## Where to go next

| Situation | Skill |
|---|---|
| The effects are performed inside the business logic, so there is nothing to classify yet | `effects-as-values` |
| The `Approved` brand, and parsing a person's decision where it enters | `strong-typescript` |
| The effect union and the exhaustive `switch` over it | `discriminated-unions` |
| A shape that is expensive to reverse at design time, or the three outcomes of a remote write and its idempotency key | `architect` |
| Proving a change works when the proof run must not fire a real one-way effect | `proof-of-done` |
| "Never delete, only archive" told to an agent, which belongs in a permission or a check and not in a prompt line | `corrections-to-checks` |

## When NOT to use it

- A prototype with no real credentials and no real data. Nothing is one-way yet, and a gate there only slows the part that is supposed to be fast.
- Gating two-way actions. Every approval prompt for something harmless teaches people to click yes, and that habit defeats the gates that matter.
- An action whose undo has actually been exercised. It is a two-way door, so leave it to the checks.
- Soft-delete where the law or a contract requires real erasure, such as a privacy deletion request. Archive is the wrong substitute there. Keep the delete and gate it.
- A single operator doing the action by hand. The person already is the gate, and an approval step would ask them to approve themselves.
- The typed gate for one effect in one place. Rung 4 costs a union, a classifier and a queue someone has to read. A removed permission and a confirmation step do the same job until there are several effects.
