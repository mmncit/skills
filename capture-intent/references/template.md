# The intent template

Copy this into `intent/YYYY-MM-DD-short-name.md`. Keep the headings; a reader and a check can then find each part in every intent. Delete the guidance lines in parentheses.

```markdown
# Intent: <short name>

Author: <who raised it> · Owner: <who accepts or closes it> · Status: draft · Opened: <YYYY-MM-DD> · Source: <conversation, ticket, alert or dataset>

## Problem

(What someone cannot do today, in the requester's words, and what it costs them.)

## Who is affected

(The people or systems that have the problem, with a rough count.)

## What better looks like

(What would be observably different. No screens, endpoints or tables unless they are a constraint.)

## How we will know

| Measure | Today | Target | Where it is read |
|---|---|---|---|

## Constraints

(Dates, budget, regulation, systems that cannot change, data that must be used.)

## Out of scope

(What a reasonable reader might assume is included and is not.)

## Open questions

| Question | Owner |
|---|---|

## Decision

(Filled by the owner: accepted or closed, the date, and the reason.)
```

## A filled example

```markdown
# Intent: refund status for support agents

Author: support team lead · Owner: payments product owner · Status: proposed · Opened: 2027-01-08 · Source: support ticket queue, refunds tag

## Problem

Support agents cannot tell a customer where their refund is. They open a ticket with the payments team and wait, usually a day, while the customer contacts us again.

## Who is affected

About 40 support agents, and customers waiting on roughly 300 refunds a week.

## What better looks like

An agent answering a refund question can tell the customer the refund's current state and expected date during the same conversation.

## How we will know

| Measure | Today | Target | Where it is read |
|---|---|---|---|
| Refund tickets escalated to payments per week | about 120 | under 20 | ticket queue, refunds tag |
| Repeat contacts about the same refund | unknown | to be set once measured | support analytics |

## Constraints

Agents must not see full card numbers. The payments ledger stays the source of truth.

## Out of scope

Agents issuing or changing refunds. This intent is about seeing state only.

## Open questions

| Question | Owner |
|---|---|
| Can repeat contacts per refund be measured today? | support analytics |
| Do partial refunds need to show each part separately? | payments product owner |

## Decision
```
