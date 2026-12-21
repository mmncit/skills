# Installation

Install every skill globally for Claude Code:

```bash
npx skills add mmncit/skills -g -a claude-code -s '*' -y
```

Use `-a codex` for Codex. Other supported identifiers include `cursor`, `gemini-cli`, `github-copilot`, `zed` and `windsurf`. The Claude Code identifier is `claude-code`, not `claude`.

Install one skill:

```bash
npx skills add mmncit/skills -g -a codex -s system-context -y
```

Global installations are available across projects for the selected agent. Omit `-g` for a project installation. The CLI manages skill files and agent links; its output identifies the installed locations. If the agent has not picked up an installation, start a fresh session.

## Install as a Claude Code plugin

The repository is also a Claude Code plugin marketplace with one plugin, `mmncit-skills`, that holds every skill:

```bash
claude plugin marketplace add mmncit/skills
claude plugin install mmncit-skills@mmncit-skills
```

Plugin skills are namespaced, so they load as `mmncit-skills:architect`, `mmncit-skills:tdd` and so on. Run `claude plugin marketplace update mmncit-skills` to pick up new skills. If the same skills were installed earlier with the skills CLI, remove those copies, or each skill loads twice.

## Pin a version

Versions apply to the whole collection. Choose a tag from [Releases](https://github.com/mmncit/skills/releases) and include it in the source. For example:

```bash
npx skills add mmncit/skills@v1.0.0 -g -a codex -s '*' -y
```

`fact-check` was published as `claims-check` up to `v1.0.0`, so that tag installs it under the old name. The same form can pin a full commit SHA. Without a ref, installation follows the repository's default branch. Use a release tag or full commit when teammates or CI need the same snapshot.

See the upstream [skills CLI reference](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) for supported source formats, agents and options.

## Change versions

Run the install command with the desired tag and the same agent and skill selection. The CLI handles an existing installation. Choose an older tag in the same way when rolling back; local edits may be replaced.

For project installations, commit the CLI's `skills-lock.json` in the consuming project if it tracks one. `npx skills install` restores the locked sources. This collection's own lock and installed-agent directories are local artifacts, not part of its release process.

The [release guide](releases.md) explains how maintainers create tags and publish snapshots. GitHub also provides ZIP and tar archives for each release.
