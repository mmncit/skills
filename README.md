# Agent skills

Guidance for designing, writing and refactoring TypeScript, reviewing changes, and keeping business and platform context accurate. Each skill is a Markdown workflow that an agent loads when needed.

## Install

Install the collection globally for Claude Code:

```bash
npx skills add mmncit/skills -g -a claude-code -s '*' -y
```

Use `-a codex` for Codex or `-s system-context` for one skill. Claude Code can also install the collection as a plugin:

```bash
claude plugin marketplace add mmncit/skills
claude plugin install mmncit-skills@mmncit-skills
```

For pinned versions, project installs and the plugin, see [Installation](docs/installation.md).

## Skills

Start with [functional-architecture](functional-architecture/) for code shape or [architect](architect/) for design. Read each skill's limits before applying it.

| Code shape | Purpose |
|---|---|
| [functional-architecture](functional-architecture/) | Pure functions and explicit ownership |
| [discriminated-unions](discriminated-unions/) | Model valid states with tagged unions |
| [algebraic-composition](algebraic-composition/) | Combine transformations and results |
| [domain-functors](domain-functors/) | Map over fixed-shape wrappers |
| [effects-as-values](effects-as-values/) | Make failure and I/O explicit |
| [entity-factory](entity-factory/) | Build variants through a registry |
| [policy-as-data](policy-as-data/) | Share policy across deployment boundaries |
| [react-state](react-state/) | Keep React state consistent |

| Design and verification | Purpose |
|---|---|
| [architect](architect/) | Settle types and module boundaries |
| [arena](arena/) | Compare independent design attempts |
| [interrogate](interrogate/) | Reproduce failures in finished changes |
| [tdd](tdd/) | Prove a test fails before implementing |
| [strong-typescript](strong-typescript/) | Replace assertions with checked types |
| [no-comments](no-comments/) | Remove comments that repeat the code |
| [fact-check](fact-check/) | Verify claims in PRs and reports |
| [prune-tests](prune-tests/) | Find tests that cannot fail or repeat others |
| [agent-context](agent-context/) | Maintain agent instructions and memories |
| [system-context](system-context/) | Capture and check business and platform rules |
| [proof-of-done](proof-of-done/) | Prove finished work by using it |
| [user-qa](user-qa/) | Check customer access, data and real user workflows |
| [code-cleanup](code-cleanup/) | Prune unused code and simplify with behavior checks |
| [one-way-doors](one-way-doors/) | Gate actions that cannot be undone |
| [corrections-to-checks](corrections-to-checks/) | Turn repeated corrections into automatic checks |
| [api-first](api-first/) | Put an app's UI, assistant tools and scripts on one versioned API |
| [capture-intent](capture-intent/) | Write down why a change should exist before the spec |
| [sdlc](sdlc/) | Run the lifecycle with the right agent, context and gate per phase |

| Graphics | Purpose |
|---|---|
| [draw-calls](draw-calls/) | Cut draw calls in three.js, WebGL and WebGPU without changing the picture |

## Documentation

- [Installation and version pinning](docs/installation.md)
- [Choosing between related skills](docs/choosing-skills.md)
- [How skills load](docs/how-skills-load.md)
- [Releasing a version](docs/releases.md)
- [Contributing](CONTRIBUTING.md)
- [Credits](docs/credits.md) and [third-party notices](THIRD_PARTY_NOTICES.md)

## License

[MIT](LICENSE).
