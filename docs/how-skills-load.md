# How skills load

A skill's `description` in its frontmatter is the only text an agent sees when deciding whether to load it. That is why the descriptions here read as lists of symptoms and phrasings rather than summaries. You rarely need to name a skill: describing the problem is usually enough to trigger the right one.

Reference files under `references/` are not loaded with the skill. The `SKILL.md` points at them and the agent reads one when it needs that level of detail. This keeps the initial load small when all you wanted was the ladder.

Each family has a front door that carries a routing table naming the others: `functional-architecture` for code shape and `architect` for design. A front door does not pull its siblings in. Loading it gives you its own guidance plus a table saying which sibling fits which problem. The agent then loads that sibling separately. There is no mechanism for one skill to invoke another, and in practice you would not want five of these documents in context at once.

## Skill layout

```
<skill-name>/
├── SKILL.md          the guidance, loaded first
├── README.md         what you are reading now, one per skill
└── references/       detail, loaded on demand
```

See [Contributing](../CONTRIBUTING.md) for the frontmatter and validation contract.
