---
name: api-first
description: "Make an app API first, so its own UI, its AI assistant or MCP tools and customer scripts all go through one documented, versioned API, and none of them holds data or rules the API lacks. Use when someone says 'make this app API first', 'one API for the app, the assistant and customers', 'publish an OpenAPI contract', 'block breaking API changes in CI', 'the assistant tools query the database directly', 'the frontend computes columns the API does not return', 'exports only work in the browser', 'unknown values come back as 0', 'ids change after a data refresh', 'add a public versioned API', 'score our apps against the API-first bar', or 'run this across all our repos'. Audits each app against a ten-item checklist, records evidence and open decisions in a state file, then advances one item per pass with a small pull request. Runs across many apps and repositories with fresh-context subagents or a headless loop. Not for designing one new endpoint, an internal service with a single caller, or settling product questions such as id schemes, licensing or term definitions on the team's behalf."
---

# API first

An app is API first when every client it has, its own UI, its assistant tools and a customer's script, calls the same documented, versioned API, and none of them holds data or a rule the API lacks. Then a feature built once works in all three. Until then each client gets data its own way, and the same number can differ depending on who asked.

Two symptoms call for this skill. The assistant or a script cannot do something the UI can, because the UI computes it in the browser or the tool reads the database directly. Or a contract change reached a client before anyone noticed it broke, because nothing checks the contract.

The work is a fixed sequence of phases over a checklist. Most single apps need phases 1 to 4 once, then phase 5 repeated one item at a time. A fleet of apps runs the same phases through a loop; see [references/loop.md](references/loop.md).

## The bar

The ten checklist items, with their evidence and done conditions, are in [references/checklist.md](references/checklist.md). In short:

| Id | The bar |
|---|---|
| AF0 | Every endpoint and tool is classified public or internal, and the open decisions are listed |
| AF1 | One machine-readable contract, generated from the code, with a version |
| AF2 | A required check blocks breaking contract changes, and every contract change bumps the version |
| AF3 | A versioned public surface beside the API the app uses today |
| AF4 | Assistant tools call only contract operations, declare which, and a test fails on anything undeclared |
| AF5 | No derived data or business rule lives only in a client |
| AF6 | One token works for every client, and entitlement is checked at the gateway and again in the service |
| AF7 | One paging rule everywhere, and an export path outside the browser |
| AF8 | Stable ids, unknown values as null rather than zero, and each domain term defined once |
| AF9 | A published reference with setup guides, linked from the app |

If another app in the same organization already meets the bar, use it as the reference and measure against its code on a stated date, not against slides about it. Counts in a presentation drift within weeks.

## 1. Bound the run

Name the app and every repository that makes up its API surface: the service, each client (web app, assistant tools, SDK), the gateway or edge layer that authenticates requests, and wherever entitlement is decided. An app is usually more than one repository, and most of the bar is checked across them.

Pin each repository's revision and dirty state. Separately, find out what is deployed to each environment. Work merged on the development branch is not in production until a deploy carries it, and the status has to say which.

Read each repository's agent instructions first. Use `system-context` when the contracts, entitlement rules or consumers are not already written down; this skill needs that map and should not rebuild it ad hoc.

## 2. Audit against the checklist

Read only. For each item, record a status and the evidence behind it: a file and line, a command and its output, or a deployed version. Statuses are `todo`, `in-progress`, `in-review`, `done-dev`, `done-prod`, `blocked-decision`, `unknown` and `n/a`. An `n/a` needs a reason, such as an app with no assistant tools. An `unknown` names what could not be reached, such as gateway configuration in a repository outside the run.

Count operations and tools from the code, not from a README. Where a client derives data, list each derived field, chart series and export column, with the client file that computes it. That list is the work for AF5, and its length is the best size estimate the audit produces.

Check the data conventions by calling the API, not by reading types. A nullable type that is filled with `0` at serialization still fails AF8.

## 3. Record decisions; never make them

Some items cannot move until a person decides. Write each as a question with the options and what each option costs, mark the dependent items `blocked-decision`, and keep going with the rest. Typical ones:

- Who owns this work, and is the app in scope now.
- Which field becomes the public id, and whether old ids and links redirect or break once.
- Whether unknown-as-null applies only to the new public API or also to the one the app uses today.
- Which permission or licence grants access to the public API.
- Whether entitlement at a finer grain than the app is coming, and whether the public API waits for it.
- Which features are public and which stay internal, especially those that cost model calls or serve licensed content.
- Whether every licence may export.
- What a disputed domain term means, when two places in the code disagree.
- Which release rules apply: version tags, a changelog, deprecation windows.
- Where the work ranks against other releases.

An id scheme, a public version and a published reference are expensive to reverse. Treat them as `one-way-doors`: the agent prepares, a person decides and publishes.

## 4. Write the state file

The state file is the plan and the memory between passes. Its format is in [references/loop.md](references/loop.md). It holds the pinned revisions, a row per checklist item with status, evidence and next action, the decisions list, and a `next:` line naming the one item the next pass should take, or `none` with the reason.

Order the items by dependency, not by checklist number. A sequence that works:

1. Inventory and decisions (AF0).
2. The contract and its check (AF1, AF2), then the versioned public surface (AF3) once its decisions are made. Unknown-as-null and stable ids (AF8) land here, because they change the public shape.
3. What clients cannot get yet: move derived data, chart series and exports into the service as operations (AF5 server side, AF7), and define each term once (AF8).
4. The assistant on the API (AF4). This can run as soon as AF1 exists, in parallel with step 3.
5. The app on the API, screen by screen, deleting its own copies of the rules as each screen moves (AF5 client side), with the reference linked from help (AF9).
6. Publish: the reference goes out, a script and an assistant are checked against development, and production is a separate decision.

Each step ships on its own. The app keeps working on the API it uses today until each screen has moved.

## 5. Advance one item per pass

Take the item named by `next:`. Fetch, then make the smallest change that moves it on a branch named for the item, cut from the up-to-date default branch in its own worktree, with tests in the same change. Leave the main checkout as you found it, so the next pass does not branch from this one. Use `tdd` for the guard: a contract check is proven by a deliberately breaking change that the check rejects, and a tool check by a tool that reaches past the contract and fails the test.

A rule moving from a client into the service is a `policy-as-data` problem. Move it once, have the client read the result, and delete the client's copy in the same change that switches the screen. A client copy left behind "for now" is a second definition.

For AF4, give each tool a declared list of operation ids and a client that refuses any other. The shape, in TypeScript:

```ts
declare const contract: { readonly operations: { readonly listOrders: unknown; readonly getOrder: unknown } };

type OperationId = keyof typeof contract.operations;

type Call = (id: OperationId, args: unknown) => Promise<unknown>;

interface Tool<I, O> {
  readonly name: string;
  readonly operations: readonly OperationId[];
  run(input: I, call: Call): Promise<O>;
}

const scopedCall = (call: Call, allowed: readonly OperationId[]): Call => (id, args) =>
  allowed.includes(id) ? call(id, args) : Promise.reject(new Error(`${id} is not declared`));
```

Two tests enforce it: every declared id exists in the contract, and every tool run against fixtures through `scopedCall` succeeds. A third, static check fails when a tool module imports the data layer directly, since a runtime check only covers the paths the fixtures reach. Tools may call the operations in process rather than over the network; what matters is that they go through the same handler and the same checks.

Write each tool's description from the shared term definitions. A tool that tells the model a threshold different from the one the service applies is the most common drift this check misses.

When the change is up for review, set the item to `in-review`, write the branch or pull request into the evidence, update `next:`, and stop. One item per pass keeps each review small and each failure attributable. Never merge, deploy or publish from a pass.

If the same item fails twice, stop working it. Write what was tried and what the evidence says for and against it, mark it `blocked-decision` or `unknown`, and move `next:` on.

## 6. Verify and report

An item reaches `done-dev` when its change is merged and running in development, and `done-prod` when a deploy carries it. Re-audit those two states from the deployed version, not from the pull request.

The app is done when four acceptance checks pass on the environment being claimed:

- A script holding only a token pulls every record, gets null where a value is undisclosed, and gets the same ids on a second run after a data refresh.
- An assistant answers a question over the whole dataset without clipping at a page, and can make every change the app can make.
- The app holds no data rule the API lacks.
- The build fails on a breaking contract change and on a tool that uses an undeclared operation.

Use `proof-of-done` to name and run those checks through the real surfaces, and `user-qa` when moving screens risks a workflow regression. Run the report and the state file's status claims through `fact-check` before anyone outside the run reads them.

Before adopting or substantially changing this procedure, use [references/evaluation.md](references/evaluation.md). A state file full of statuses does not prove the agent judged them well.

## Where to go next

| Need | Skill |
|---|---|
| The design family's front door, or a contract shape still undecided | `architect` |
| Contracts, consumers and entitlement rules mapped across repositories | `system-context` |
| A rule that lives in a client and the service, moved to one place | `policy-as-data` |
| Ids, public versions and publishing kept behind a person | `one-way-doors` |
| A guard seen failing before the change that satisfies it | `tdd` |
| A correction you keep giving, turned into a check such as the contract check | `corrections-to-checks` |
| The acceptance checks run through the real surfaces | `proof-of-done` |
| Screens moved without breaking user workflows | `user-qa` |
| Status claims checked before the report goes out | `fact-check` |

## When NOT to use it

- An internal service with one caller and no plan for another. A public contract, a version policy and a reference page are overhead it will never repay.
- A single new endpoint. Design it with `architect`; this skill is for the whole surface.
- A product decision dressed as engineering. The id scheme, licensing, what a term means and what is public belong to people. The skill records them and waits.
- A team that cannot review a pull request per item. The loop produces small changes on purpose; batching them back into one large one loses the reason for running it.
- Exports sized for a background job when a file returned in one response would do. Build the job only when a single export runs to many thousands of rows; it can be added later without breaking the contract.
- An audit is evidence about the revisions and environments it read. It is not a guarantee about other branches, other deployments or clients outside the repositories in scope.
