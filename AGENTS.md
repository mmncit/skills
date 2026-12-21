# AGENTS.md

Guidance for Claude Code and other coding agents working in this repository.

> **This file is deliberately not named `CLAUDE.md`.** This is a public, vendor-neutral repo and `CLAUDE*` is gitignored to keep it that way. Do not create a `CLAUDE.md` here — put repo conventions in this file instead. (A gitignored local `CLAUDE.md` symlink to this file is fine on an individual machine.)

## What this repo is

A collection of **published agent skills** — one directory per skill, each a coding-guideline document rather than executable code. Pushing to `main` with any `**/SKILL.md` changed triggers `.github/workflows/publish.yml`, which validates every skill's frontmatter and then registers the repo on skills.sh via `npx skills add mmncit/skills`.

This is a **public, user-branded repo.** Treat everything in it as something other people will read with the author's name on it.

## Commits — read before committing

**Author must be `mmncit <mmncit@gmail.com>`.** The machine's *global* git identity is a work account, and it has leaked into this repo's history before, requiring a rewrite. This repo's local config is already set correctly — verify rather than assume:

```bash
git -C . config user.email
```

If that prints anything but `mmncit@gmail.com`, fix it locally (never `--global`) before committing.

**No AI attribution trailers.** Do **not** append `Co-Authored-By: Claude ...`, `Generated with Claude Code`, or any equivalent. This overrides the default instruction to add a co-author trailer. Commits here carry one author and no machine byline.

**Do not rewrite published history on your own initiative.** `main` is pushed and skills are registered from it. If a commit needs fixing, say so and propose the command — the repo owner runs rewrites and force-pushes. Note that they may do so mid-session, so re-check `git rev-parse HEAD origin/main` before making claims about push state rather than trusting an earlier reading.

## Skill anatomy

```
<skill-name>/
├── SKILL.md          required
├── README.md         required — the human-facing page for that skill
└── references/       optional — deferred detail, loaded on demand
```

Every skill has a README and they all follow one template: what it is, the ladder or
shape at a glance, a Contents table, "When it fires", "When it does not", a Siblings
table of relative links, and a Credit section where a source applies. Copy the nearest
existing one rather than inventing a new arrangement. READMEs are written in the repo
owner's prose style: no em or en dashes, and no bolded lead-in lists. The SKILL.md
bodies predate that rule and are left as they are.

**`SKILL.md` frontmatter is exactly two keys, `name` and `description`.** CI parses it with a real YAML parser and fails the build if:

- the frontmatter block is missing or malformed,
- `name` is absent, or
- `name` does not exactly equal the containing folder name, or
- `description` is absent.

Malformed YAML — most often an unquoted `: ` inside `description` — makes the skills CLI *silently skip* the skill at publish time, so it never registers. Wrap the description in double quotes, on a single line; `scripts/check-skills.mjs` enforces both, and a folded or multi-line description will fail it even though YAML would accept one.

**The `description` is the recall surface, not a summary.** It is the only text an agent sees when deciding whether to load the skill, so it must enumerate concrete symptoms and the phrasings a user would actually type — not describe the document. Existing descriptions run 800–1100 characters and read as a list of trigger conditions. Match that.

**Body conventions**, as established by the existing skills:

- Open with the core idea in two or three sentences, then a short diagnostic ("two symptoms that say…").
- Structure the advice as a **ladder of increasing cost**, and state where most readers should stop. The design skills that run a fixed procedure, `arena`, `interrogate` and `no-comments`, use ordered phases or steps instead, and the ladders in `tdd` and `corrections-to-checks` are sequences to finish rather than places to stop. They still open with the core idea and close with the limits.
- TypeScript for all examples, `BEFORE`/`AFTER` pairs where a refactor is being shown.
- Close with a **"When NOT to use it"** section that names real costs. This is load-bearing — a skill that only argues for itself gets applied where it doesn't belong.
- Verify runtime claims before asserting them. If a code sample depends on library behaviour (a round trip preserving a field, a flag doing what the docs imply), run it.

## Cross-linking

There are two families, each with a front door that carries a routing table in both its `SKILL.md` and `README.md`. `functional-architecture` is the door for the code-shape skills. `architect` is the door for the design skills: `arena`, `interrogate`, `tdd`, `strong-typescript`, `no-comments`, `fact-check`, `prune-tests`, `agent-context`, `system-context`, `proof-of-done`, `user-qa`, `code-cleanup`, `one-way-doors`, `corrections-to-checks`, `api-first`, `capture-intent` and `sdlc`. A door's README keeps its routing table under a `## The front door of N` heading, where N counts the routed skills plus the door itself, and has no second table listing the same skills.

**When adding a skill, add a row to its family's door** and update that door's "front door of N" heading, or the new skill is undiscoverable from the entry point. Families are declared once, in `FAMILIES` at the top of `scripts/check-skills.mjs`: `doorOf` maps a skill to its door, a skill with no entry is checked against `defaultDoor` (`functional-architecture`), and `null` marks a skill no door routes to. A new design skill needs one line there, moving a skill means changing its one value, and a new family starts with the first entry that names its door. Add a reciprocal link in the new skill's "Where to go next".

The design skills credit [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, MIT licensed, in their README Credit sections and `docs/credits.md`, linked from the root README. Keep that credit when editing them. Ideas from Matt Pocock's skills, Addy Osmani's agent-skills and rfxn's rdf are restated in this repository's own words and credited the same way. rdf is GPL v2, so never paste its text here; restate the method instead. Their multi-model steps use Claude models only (`fable`, `opus`, `sonnet`), by the repository owner's choice; do not add steps that shell out to other vendors' CLIs.

## Validating locally

Run this before pushing. It has no dependencies and takes well under a second:

```bash
node scripts/check-skills.mjs
node --test scripts/release-info.test.mjs
```

It checks frontmatter against the contract above, that every skill has a README and a
"When NOT to use it" section, that every `references/` file is pointed at and every
pointer resolves, that sibling links name real skills, that no skill is a dead end with
zero outbound links, that every name in `FAMILIES` is a real skill, that each front
door's routing table lists every skill in its family and its "front door of N" heading
matches that table, and that the root README lists every skill. The last two are the
checks that exist because that drift has already shipped twice.

The pull-request workflow runs the repository checker and release tests. The skills.sh
publishing job runs the frontmatter half with a real YAML parser. To reproduce just
that part, without writing `node_modules` into this repo:

```bash
npm i --no-save --prefix /tmp/skillcheck js-yaml@4 >/dev/null && node -e "const y=require('/tmp/skillcheck/node_modules/js-yaml'),fs=require('fs'),p=require('path');let bad=0;for(const d of fs.readdirSync('.',{withFileTypes:true})){if(!d.isDirectory()||d.name.startsWith('.')||d.name==='temp')continue;const s=p.join(d.name,'SKILL.md');if(!fs.existsSync(s))continue;const m=fs.readFileSync(s,'utf8').match(/^---\n([\s\S]*?)\n---/);try{if(!m)throw new Error('no frontmatter');const fm=y.load(m[1]);if(fm.name!==d.name)throw new Error(\`name '\${fm.name}' != folder\`);if(!fm.description)throw new Error('no description');console.log('  ok  '+fm.name)}catch(e){console.log('  ERR '+s+': '+e.message);bad=1}}process.exit(bad)"
```

## Claude Code plugin

`.claude-plugin/marketplace.json` makes the repository installable as a Claude Code plugin. It is the one vendor-specific file here, kept because it lets the collection install in two commands without changing any skill. It lists every skill folder explicitly; `scripts/check-skills.mjs` fails when a skill is missing from that list or the list names a folder that is not a skill, so a new skill means one more line there. Check it with `claude plugin validate .`, which reports a "pathsNotRead" line per skill as information, not as a failure.

## Not part of the repo

`skills-lock.json`, `.agents/`, and `temp/` are gitignored local artifacts — `skills-lock.json` is generated by `npx skills add` and is not the registration mechanism. Don't commit them, and don't "fix" them when they look stale. If you install anything for a local check, keep it out of the working tree.
