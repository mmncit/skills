# Hooks as gates

A hook is a command the agent harness runs at a fixed moment, whatever the agent intended. That makes it the place for rules that must hold. These examples are for Claude Code; the shape and fields follow its hooks reference at code.claude.com/docs/en/hooks. Other harnesses have similar events under other names.

Each script reads the tool call as JSON on standard input and needs `jq`. Each was run against sample input: a matching call produces the decision shown, and any other call produces no output and exit code 0, which leaves the normal permission flow alone.

## Wiring

Team hooks go in the repository's `.claude/settings.json`, with the scripts committed beside it in `.claude/hooks/`. `$CLAUDE_PROJECT_DIR` is the directory the session started in.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/protect-paths.sh" }]
      },
      {
        "matcher": "Bash",
        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/ask-before-release.sh" }]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/lint-after-edit.sh" }]
      }
    ]
  }
}
```

A matcher made of names and `|` matches those tools exactly. Tools from an MCP server are named `mcp__<server>__<tool>`, so `mcp__deploy__.*` matches all of one server's tools.

## Refuse edits to protected paths

Before an edit or write. `deny` blocks the call, and the reason is shown to the agent so it can tell the person what to do.

```bash
#!/usr/bin/env bash
path=$(jq -r '.tool_input.file_path // empty')
case "$path" in
  */migrations/*|*/.github/workflows/*|*/.claude/settings.json)
    jq -n --arg p "$path" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: ("\($p) is a protected path. Ask a person to make this change.")}}'
    ;;
esac
exit 0
```

Protect the hooks and the settings file themselves, or an agent under pressure can edit the gate away.

## Ask before a release

Before a shell command. `ask` stops and asks the person before the command runs. Adjust the patterns to the commands that release or change shared infrastructure in this repository.

```bash
#!/usr/bin/env bash
cmd=$(jq -r '.tool_input.command // empty')
case "$cmd" in
  *"git push"*main*|*"terraform apply"*|*"kubectl apply"*|*" deploy"*)
    jq -n --arg c "$cmd" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: ("This command can release or change shared infrastructure: \($c)")}}'
    ;;
esac
exit 0
```

Pattern matching on a command line is a speed bump, not a wall: a command can be spelled many ways. Where a release must never happen from an agent, remove the credential instead, as `one-way-doors` describes.

## Format and lint after an edit

After an edit or write. The formatter runs silently; a lint failure comes back to the agent as `decision: "block"` with the output, next to the tool's result, so it fixes the file before moving on. The tools are looked up in the project and skipped when absent, so a repository without them is not blocked.

```bash
#!/usr/bin/env bash
path=$(jq -r '.tool_input.file_path // empty')
bin="$CLAUDE_PROJECT_DIR/node_modules/.bin"
case "$path" in
  *.ts|*.tsx|*.js|*.mjs) ;;
  *) exit 0 ;;
esac
[ -x "$bin/prettier" ] && "$bin/prettier" --write "$path" >/dev/null 2>&1
[ -x "$bin/eslint" ] || exit 0
if ! out=$("$bin/eslint" "$path" 2>&1); then
  jq -n --arg p "$path" --arg o "$out" '{decision: "block", reason: ("eslint failed on \($p). Fix these before continuing:\n\($o)")}'
fi
exit 0
```

## Rules nobody may turn off

A repository's hooks can be disabled in a person's local settings. For a rule the whole organization depends on, an administrator puts the hooks in managed settings and sets `allowManagedHooksOnly` to `true`, which stops user, project and local hooks from running at all. The managed settings file lives at `/Library/Application Support/ClaudeCode/managed-settings.json` on macOS and `/etc/claude-code/managed-settings.json` on Linux.

Hooks run on the machine where the agent runs. A rule that must hold for every change, whoever made it, also needs a server-side check: a required status check, branch protection, or a code owner on the protected paths.
