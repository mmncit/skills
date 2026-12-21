# Running it across many apps

The unit of work is an app, not a repository. An app's API surface usually spans a service, one or more clients and a gateway, and most checklist items are only true across all of them. So the run starts from a fleet file that groups repositories by app, and keeps one state file per app.

Every pass runs in a fresh context and reads its state from the file. A long session argues for whatever it already concluded, and the next pass should judge the code, not the last pass's opinion of it.

## The fleet file

One section per app. Paths are absolute and contain no spaces, because the loop below passes them to the agent as arguments.

```markdown
# Fleet

## orders
- service: /work/orders-service
- client: /work/web/apps/orders
- tools: /work/orders-service/assistant
- gateway: /work/edge-functions
- reference: /work/catalog-service

## billing
- service: /work/billing-api
- client: /work/web/apps/billing
- gateway: /work/edge-functions
```

`reference` is optional: another app that already meets the bar, read for patterns and never changed. Two apps may share a repository, such as one gateway. Their writers then take turns.

## The state file

One per app, in a runs directory outside every repository, such as `api-first-runs/orders.md`. Keeping it out of the repositories means an audit writes nothing to them.

```markdown
# orders

next: AF2
updated: 2027-01-12

## Revisions

| Repository | Branch | Commit | Dirty | Deployed to dev | Deployed to prod |
|---|---|---|---|---|---|
| orders-service | main | 4f1c2ab | no | 4f1c2ab | 9e07d31 |

## Items

| Id | Status | Evidence | Next action |
|---|---|---|---|
| AF0 | done-dev | inventory below, 31 operations, 9 tools | |
| AF1 | done-dev | contract at openapi.json, version 1.2.0, regenerates clean | |
| AF2 | todo | no contract check in CI | add required check, prove with a breaking branch |
| AF3 | blocked-decision | waits on D2, D3 | |
| AF4 | in-review | branch api-first/af4-declare-operations, PR 214 | |

## Decisions

| Id | Question | Options and cost | Owner | Answer |
|---|---|---|---|---|
| D2 | Which field is the public id? | keep row id, breaks on refresh; use upstream key, needs a data model change | unowned | |

## Inventory

## Log
```

The `next:` line is the contract between passes and the loop. A pass ends by writing the next eligible item there, or `next: none` followed by the reason: all done, everything left is blocked, or the pass budget ran out. The log gets one line per pass: date, item, outcome.

An item is eligible when its status is `todo` or `in-progress` and everything it waits on, in the dependency table of [checklist.md](checklist.md), is at least `done-dev`. An item in review still blocks its dependents: a dependent has to branch from code that already contains it, and review can change it.

## Pass types

An audit pass is read only in the repositories and writes only the state file. It fills every item, the revisions table, the inventory and the decisions. Audits of different apps can run in parallel, and they are the cheap first move across a fleet: the state files together are a scorecard.

An advance pass takes the item named by `next:`, fetches, and makes one change in one repository on a new branch cut from the up-to-date default branch, in its own worktree. It runs the tests, commits on that branch, sets the item to `in-review` with the branch in its evidence, picks the next eligible item and stops, leaving the main checkout as it found it. Without that, the next pass branches from the last one and the changes stack by accident. It never pushes to a default branch, merges, deploys or publishes. Pushing the branch and opening a pull request are allowed only when the person running the loop said so.

A verify pass re-reads merged and deployed state and moves items from `in-review` to `done-dev` or `done-prod`, or back to `todo` with the reviewer's reason. Run it before advancing an app whose items have been in review.

Never run two writers in the same repository at once. Across different repositories, advance passes can run in parallel, each in its own worktree.

## Stop conditions

A loop for one app stops when any of these holds:

- `next: none`.
- Two passes in a row left `next:` on the same item. A pass that succeeds always moves it, so this means the item failed twice. The second pass should already have marked it `blocked-decision` or `unknown` with what was tried; the loop stops in case it did not.
- The pass budget for the run is spent.

## Running it in a session with subagents

The orchestrator reads the fleet file and the state files and nothing else. For each app it starts one subagent per pass with a brief like this, then reads the state file it left:

```text
Use the api-first skill. Run one <audit | advance | verify> pass for the app
"<app>". Its repositories are listed under "## <app>" in <fleet file>. Its
state file is <runs dir>/<app>.md; read it first and update it last.
Follow each repository's own agent instructions. Advance passes: one item,
one repository, one new branch, tests in the same change; no push to a
default branch, no merge, no deploy, no publish. Record decisions as
questions; never answer them. End by writing the next: line.
```

Audits can be dispatched for every app at once. For each app, run a verify pass first if anything is in review, then advance passes one after another. The orchestrator's own context stays small, because each subagent's work comes back through a file.

A self-paced in-session loop works the same way if each tick only dispatches a fresh subagent and reads its state file. A loop that does the work in its own context accumulates every earlier pass and should be avoided.

## Running it headless

The same passes from a shell, one fresh process per pass. Run the audit first:

```bash
fleet=/work/fleet.md
runs=/work/api-first-runs
mkdir -p "$runs"

apps() { sed -n 's/^## //p' "$fleet"; }
repos() { awk -v app="$1" '/^## /{on=($2==app)} on && /^- /{print $3}' "$fleet"; }

for app in $(apps); do
  claude -p "Use the api-first skill. Run one audit pass for the app \"$app\" listed in $fleet. Write the state file $runs/$app.md and change nothing in the repositories." \
    --permission-mode acceptEdits --add-dir "$runs" $(repos "$app") \
    < /dev/null > "$runs/$app.audit.log" 2>&1 &
done
wait
```

Audit passes can still edit the repositories, because `acceptEdits` and `--add-dir` allow it; the read-only promise rests on the brief. Start from clean checkouts and check them afterwards:

```bash
for app in $(apps); do
  for repo in $(repos "$app"); do
    [ -z "$(git -C "$repo" status --porcelain)" ] || echo "audit of $app changed $repo"
  done
done
```

Then, one app at a time, a verify pass followed by advance passes up to a budget:

```bash
budget=8

for app in $(apps); do
  state="$runs/$app.md"
  claude -p "Use the api-first skill. Run one verify pass for the app \"$app\" listed in $fleet, using the state file $state." \
    --permission-mode acceptEdits --add-dir "$runs" $(repos "$app") \
    < /dev/null >> "$runs/$app.log" 2>&1
  stuck=0
  for pass in $(seq 1 "$budget"); do
    before=$(sed -n 's/^next: //p' "$state")
    case "$before" in none*) break ;; esac
    claude -p "Use the api-first skill. Run one advance pass for the app \"$app\" listed in $fleet, using the state file $state. Do the item its next: line names, then update the state file and stop." \
      --permission-mode acceptEdits --add-dir "$runs" $(repos "$app") \
      < /dev/null >> "$runs/$app.log" 2>&1
    after=$(sed -n 's/^next: //p' "$state")
    if [ "$after" = "$before" ]; then stuck=$((stuck + 1)); else stuck=0; fi
    [ "$stuck" -ge 2 ] && break
  done
done
```

Each `claude` reads from `/dev/null` so it cannot swallow the loop's input. `--add-dir` takes every directory after it, so it comes last. In print mode a tool call your settings do not already allow is refused rather than asked, so allow the build, test and git commands these repositories need before an unattended run, and read the logs for refusals afterwards.
