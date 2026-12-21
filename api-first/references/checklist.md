# The API-first checklist

One row per item in the state file. Each item says what to look for, what counts as evidence, and when it is done. "Done" here means the code meets the bar; `done-dev` and `done-prod` then say where that code is running.

Items marked "per repository" are checked in every repository of the app and are met only when all of them are.

## AF0. Inventory and decisions

Look for every route the service exposes, every assistant or MCP tool, and every call each client makes. Classify each as public, meaning a customer may build on it, or internal.

Evidence is a table of operations and tools with their classification and the client that uses each, plus the decisions list from phase 3.

Done when nothing in the inventory is unclassified and every open decision has an owner or is marked unowned.

## AF1. One contract

Look for a machine-readable contract, such as an OpenAPI document, that is generated from the service code or that the code is generated from, so the two cannot drift. A hand-written document beside the code does not count.

Evidence is the contract's path or URL, the generation command, its version field, and a count of operations compared with the routes in AF0.

Done when every public operation is in the contract, the contract has a version, and regenerating it from a clean checkout produces no diff.

## AF2. Breaking changes blocked

Look for a check in continuous integration that compares the contract on a branch with the contract on the default branch and fails on a removed operation, a removed or renamed field, a narrowed type or a newly required input. Then look for a rule that any contract change bumps the version.

Evidence is the workflow file, proof that the check is required for merging, and one run where a deliberately breaking change failed it.

Done when a breaking change and an unversioned contract change both fail the build, and the check is required.

## AF3. A versioned public surface

Look for the public operations under a version, in the path or in a header, served beside the API the app uses today. The app's current API can stay unversioned while it moves.

Evidence is the route prefix or header handling and a request to a versioned operation.

Done when the public operations answer under a version and the existing API still serves the app unchanged. Blocked until the AF0 decisions on public ids, null semantics and permission are made.

## AF4. The assistant on the API

Look at every assistant or MCP tool. Each should call contract operations only, in process or over the network, and declare which operation ids it uses. Look for imports of the data layer, raw queries or internal helpers from tool modules.

Evidence is a table of tools with their declared operations, the test that fails on an undeclared operation, the static check that fails on a direct data import, and one run of each test failing on a deliberately bad tool.

Done when every tool declares its operations, both tests exist and have been seen failing, and every capability a tool needed now exists as a contract operation. Mark `n/a` with a reason if the app has no tools and none are planned.

## AF5. No rules in clients

Per repository, for each client. Look for derived fields, computed columns, aggregations, chart series, filters applied after fetching, export formatting and default values that a client computes rather than reads. Look in tool code too: a tool that sums what an operation returns is a client rule.

Evidence is a list of each rule with the client file that computes it and whether the service has an operation that returns it.

Done when every rule is computed in the service, exposed through a contract operation, and the client copies are deleted. "Exposed but the client still computes it" is `in-progress`.

## AF6. One token, entitlement twice

Look at how each client authenticates: the app session, the assistant connection, a customer script. All three should accept the same kind of token. Then look for the licence or permission check at the gateway and again inside the service, so a request that reaches the service another way is still refused.

Evidence is the gateway configuration and the service code that each check entitlement, and two requests: one with a valid token and no licence refused at the gateway, and one sent to the service directly, refused there.

Done when one token works for all clients and both checks exist and refuse.

## AF7. Large pulls

Look for one paging rule shared by every list operation: the same parameters, the same maximum page size, a cursor or offset applied the same way, and a total or a next link. Then look for an export path that does not need a browser.

Evidence is the list operations with their paging parameters, and an export request made with a token.

Done when every list operation pages the same way and a script can export what the app can. A file returned in one response is enough until a single export runs to many thousands of rows.

## AF8. Data a client can rely on

Look at ids, missing values, units and terms.

- Ids are stable across reloads, data refreshes and rebuilds. An id derived from a row number or a load order is not.
- An unknown or undisclosed value is null, never `0`, an empty string or a sentinel.
- Units and conventions are stated in the contract, such as currency, scale and time zone.
- Each domain term with a threshold or formula is defined once and read by the service, the UI and the tool descriptions. Search for the term and its number across all repositories; two numbers for one term is a finding.

Evidence is a pulled record with a known missing value, the same record's id before and after a refresh, and the search results for each defined term.

Done when all four hold on the public surface. A stable id that needs a change to a shared data model upstream is `blocked-decision` until that change has an owner.

## AF9. Published reference

Look for a reference generated from the contract, published where customers look, with a setup guide for a script and one for an assistant, and linked from the app's help.

Evidence is the URL, the guides and the link.

Done when a person outside the team can go from the app's help to a working script using only the published pages. Publishing is a person's decision; the pass prepares it.

## Acceptance

Run these after the items, on the environment being claimed. Each needs a run, not a reading of the code.

| Id | Check |
|---|---|
| A1 | A script with only a token pulls every record, gets null where a value is undisclosed, and gets the same ids on a second run after a refresh |
| A2 | An assistant answers a question over the whole dataset without clipping at a page, and can make every change the app can |
| A3 | The app holds no data rule the API lacks |
| A4 | The build fails on a breaking contract change and on a tool that uses an undeclared operation |

## Dependencies

| Item | Waits on |
|---|---|
| AF2 | AF1 |
| AF3 | AF1, and the decisions on public ids, null semantics and permission |
| AF4 | AF1 |
| AF5 client side | AF5 service side for the same rule |
| AF8 ids | A decision on the public id, and any upstream data model change |
| AF9 | AF1, AF3 |
| A1 to A4 | Every item they exercise |
