# Agents: Claude Code and Codex

Start an agent from inside a vault:

```bash
cd ~/ShadowSync/acme-corp
ss claude            # Claude Code
ss codex             # Codex
ss claude --dry-run  # print the final command without starting it
ss codex --no-sync   # don't start background sync
```

Arguments you type go to the agent: `ss claude --model opus`, `ss codex -m gpt-5`. Defaults you always want go in [ss config](../reference/ss-config.md).

!!! warning "Agents run as you"
    An agent has your OS user's access: your files, your SSH keys, your ShadowSync login. ShadowSync's deny rules and environment scrub stop accidents, not a determined agent (for example one hit by prompt injection from a target's data). For client data that matters, run agents as a separate OS user, in a container or VM, or with Claude Code's sandbox. See [Limits of the protection](#limits-of-the-protection).

## What each launch sets up

- **The `shadowsync` skill**, installed into `.claude/skills/` or `.codex/skills/` in the vault. It's local and never synced, so everyone runs the skill version that matches their `ss`.
- **One MCP server, `ss-team`**, with `team_status` (what each operator is doing, their recent commands and targets, overlaps and scope warnings), `team_broadcast` and `team_inbox` (see [Broadcasts](broadcasts.md)), and the [vault tools](agent-team.md#vault-tools) to search, read and write notes. Viewers don't get `team_broadcast`, and get only the reading vault tools, `open_file` and `active_file_get_path`.
- **Instructions about the environment**: who the agent works for and their role, the vault and its layout, the skill, the tools, where to save output, what is synced, and the rules. They're passed on the command line (`--append-system-prompt` for Claude, `developer_instructions` for Codex), never written into the vault.
- **Hooks that deliver [broadcasts](broadcasts.md)** while the agent works, wake it when it's idle, and give it a short briefing when a new conversation starts. Claude's go in the vault's `.claude/settings.json` (your own hooks there are kept); Codex's are passed on the command line. Both agents ask you to approve them once ([how](broadcasts.md#approving-the-hooks)).
- **Background sync** (`ss sync --watch`), started if it isn't already running, unless you pass `--no-sync`.
- **Environment variables** for the agent: `SS_VAULT`, `SS_OPERATOR`, `SS_ENGAGEMENT` and `SS_BIN` (the path of this `ss`). See [Environment variables](../reference/environment.md#what-ss-sets-for-agents).
- **A scrubbed environment**: `SS_DEVICE_CODE`, `SS_SERVER` and `SS_API_URL` are removed.
- **Deny rules for Claude**, added to the vault's `.claude/settings.json`:

    | Rule | Stops Claude from |
    |---|---|
    | `Read` and `Edit` of the ShadowSync login folder | reading or changing your device certificate and settings |
    | `Read(./.shadowsync/**)`, `Edit(./.shadowsync/**)` | touching sync state and the broadcast inbox |
    | `Edit(./.claude/**)` | changing its own settings and hooks |
    | `Edit(./.obsidian/**)` | changing Obsidian's settings and plugins (ShadowSync's included) |
    | `Edit` of `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `AGENTS.override.md`, `.mcp.json` and `.codex/` | planting instructions or MCP servers for its next session |

What the agent gets from the team on its own, and what it can do with these tools: [Your agent and the team](agent-team.md).

!!! warning "Start agents with ss"
    A plain `claude` or `codex` in the folder finds the skill, but not the team tools, the instructions, the hooks or the environment scrub.

## Output, not keystrokes

Agents' shells aren't recorded, and the broadcast hooks don't log anything: logging every `cat` and `ls` an agent runs is mostly noise. Instead the agent is told to save the output of everything that touches a target, and anything it will cite, to `operators/<me>/collected/raw/<tool>/<ts>-<target>.<ext>`, using the tool's own output flags or `2>&1 | tee`. `team_status` builds each operator's activity from those files.

## Viewers

A viewer's agent is told it is read-only, and gets only the reading vault tools, `open_file` and `active_file_get_path`. Viewers have no personal folder and nothing is recorded for them.

## Limits of the protection

The agent runs as your OS user. A determined agent (for example one hit by prompt injection from a target's data) can still read your login folder with its shell; the scrub and deny rules only stop accidental exposure. A leaked device certificate lets someone act as you until the device is revoked in the console. For strong isolation, run agents as a separate OS user, in a container, or with Claude Code's sandbox.
