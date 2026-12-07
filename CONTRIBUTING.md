# Contributing

Open a pull request from a feature branch. Keep a change focused on one skill or one repository concern. [AGENTS.md](AGENTS.md) records the repository's author, writing and maintenance conventions.

## Skill layout

Each skill has a matching directory name, a `SKILL.md`, and a human-facing `README.md`. Put detail needed only for particular tasks in `references/` and link each reference from the skill or its README.

Frontmatter has exactly two keys, `name` and `description`. The name matches the directory. Keep the description on one double-quoted line so the installer can parse it. Describe concrete triggers, then keep the body focused on decisions an agent would otherwise get wrong. Every skill ends with `## When NOT to use it`.

For a new skill, add it to the root catalogue, its family's routing tables, and `FAMILIES` in `scripts/check-skills.mjs`. Add links to related skills. Preserve source credit in the skill README and [credits](docs/credits.md), with applicable license text in [third-party notices](THIRD_PARTY_NOTICES.md).

## Validate

Use Node.js 24. These checks have no package dependencies:

```bash
node scripts/check-skills.mjs
node --test scripts/release-info.test.mjs
git diff --check
```

The repository checker covers frontmatter, required files, reference and sibling links, family routing and catalogue entries. Release tests exercise version and tag validation against temporary Git repositories. If changing workflow files, also run `actionlint` locally when available.

The pull-request workflow runs the checker and release tests. The existing skills.sh publishing workflow separately parses skill frontmatter with a YAML parser after skill changes reach `main`.

## Releases

Maintainers publish the collection with version tags. See [Releasing the skills set](docs/releases.md). Ordinary documentation and skill pull requests do not create a release automatically.
