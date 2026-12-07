# ss commands

On macOS and Linux the installer also adds `shadowsync`, the same command under a second name, for when another `ss` (such as iproute2's on Linux) comes first on your PATH. Everything below works with either name.

Run `ss help <command>` (or `ss <command> --help`; for `ss claude` and `ss codex`, only `ss help claude` or `ss help codex`) for details and examples of any command. Run `ss` on its own in a terminal for the home screen; piped or in a script, it prints the command overview.

![ss help](../assets/screenshots/terminal-help.png)

## Get started

| Command | What |
|---|---|
| `ss login <server> [<code>]` | log this machine in with a device code from the [web console](../admin/console.md) (**Account → Devices → Add device**). `<server>` is a host name or IP, or a pasted console link; ss knows the ports. Leave out `<code>` to be asked for it without echo, so it stays out of your shell history, or set `SS_DEVICE_CODE`. Running it again with a new code replaces the login. |
| `ss open [<engagement>]` | set up an engagement's folder (first time: create and sync it), set up Obsidian and open it |
| `ss whoami` | who you are, the server, this device, and your engagements and roles |

Options:

- **`ss login`**: `--api <url>` is the vault API's address, when it isn't the server's host on port 8443 (same as `SS_API_URL`).
- **`ss open`**: `--no-launch` sets everything up but doesn't start Obsidian.
- **`ss whoami`**: `--json`.

## Work in an engagement

| Command | What |
|---|---|
| `ss claude [args…]`, `ss codex [args…]` | start an [agent](../guide/agents.md) in the vault with the skill, team tools and hooks. Arguments after ss's own options go to the agent. |
| `ss terminal [<engagement>]` | a [recorded terminal](../guide/terminal.md) (also `ss shell`) |
| `ss team [status] [<user>]` | [who is doing what](../guide/team-and-scope.md); `ss team` and `ss team <user>` are short for `ss team status` |
| `ss broadcast <title> [<body>]` | tell the team about a [finding or useful data](../guide/broadcasts.md) |
| `ss inbox` | the team broadcasts you haven't seen |
| `ss sync` | sync now (normally automatic) |
| `ss status` | this folder's sync state: files and who owns them |
| `ss vault check` | [what needs fixing](#ss-vault-check) in the vault's notes |
| `ss mcp` | the ss-team MCP server (team and vault tools) that `ss claude` and `ss codex` start for the agent; you don't run it yourself |

Options:

- **`ss claude`, `ss codex`**: `--vault <folder>`; `--dry-run` prints the final command without starting it; `--no-sync` doesn't start background sync. These come before the agent's arguments: everything after them, `-h` and `--help` included, goes to the agent, so `ss claude --help` is Claude Code's own help. For ss's help on the launcher, run `ss help claude`. `--` ends ss's options.
- **`ss terminal`**: `--no-sync`.
- **`ss team`**: `--since <duration>` sets how far back to look, like `6h` or `90m` (default `6h`); `--json`; `--vault <folder>`.
- **`ss broadcast`**: `--kind` (`finding`, `data` or `note`; default `note`), `--severity` (`info`, `low`, `medium`, `high` or `critical`; default `info`), `--note <path>`, `--vault <folder>`, `--agent claude` or `codex` when an agent sends it. A body of `-` is read from stdin.
- **`ss inbox`**: `--all` shows every broadcast kept here; `--json`; `--limit <n>` (default 20); `--vault <folder>`. `--hook claude` or `codex` is what the agents' hooks run, and `--wait --hook claude` what Claude Code's background wake hook runs.
- **`ss sync`**: `--watch` keeps syncing; `--start` starts background sync unless it's running; `--now` makes background sync sync at once; `--interval <duration>` is how often `--watch` scans for local edits (default `3s`); `--settle <duration>` how long a file must stay unchanged before it's uploaded (default `3s`); `--allow-deletes` lets through the deletions sync is [holding back](../guide/sync.md#mass-deletes-are-held); `--vault <folder>`.
- **`ss status`**: `--json`; `--vault <folder>`.

`--vault` defaults to `$SS_VAULT`, then the folder you're in. `ss sync` and `ss status` don't read `$SS_VAULT`: they use `--vault` or the folder you're in.

### ss vault check

`ss vault check [--json] [--vault <folder>]` reads the engagement's notes and lists what needs fixing, grouped by problem:

| Problem | What it means |
|---|---|
| Missing frontmatter | a note lacks a required field for its `type` (a finding needs `owner`, `created`, `severity` and `state`; a credential `account` and `cred_type`; and so on), or a page in `facts/` has no `type` |
| Relation properties that don't resolve | a property such as `evidence`, `affects` or `valid_on` links to a file that doesn't exist, to a bare name that several files share, or to a path the vault tools can't reach (`target-files/`, `not-synced/`) |
| Findings and credentials with no evidence | no `evidence` property linking to the raw output behind it |
| Dangling wikilinks | a link in a note's body that doesn't resolve ([how links resolve](../guide/agent-team.md#links)) |
| Duplicate host pages | two pages in `facts/assets/hosts/` with the same `ip`, or a host page whose name or `hostname` is in another host page's `aliases` or `hostname`. Exact matches only, on frontmatter operators wrote, never on target text in the body |
| Conflict copies | `<name>.conflict-<device>-<time>.md` files [left to merge](../guide/sync.md) |
| Raw files team_status can't read | files in `collected/raw/` outside a `<tool>/` folder, or whose names don't start with a `YYYYMMDDTHHMMSSZ` time |

It only reads, works offline, and exits `1` when it finds problems, `0` when the vault is clean. `--json` prints the report as JSON (`notes`, `issues` with `kind`, `path` and `detail`, and `truncated` when the vault is too big to check in full). `--vault` defaults to `$SS_VAULT`, then the folder you're in. Agents run the same check with the `vault_check` tool.

Older option names still work: `--sev` for `--severity`, `--path` for `--note`, and `--hours <n>` for `--since`.

## Manage

`--eng` defaults to the engagement whose folder you're in.

| Command | Who | What |
|---|---|---|
| `ss eng list [--json]` | anyone | engagements you can see |
| `ss eng create <id>` | anyone | create an engagement; you become its owner and its folder is set up |
| `ss eng members [--eng <id>] [--json]` | members | who is on it, directly or through a team |
| `ss eng user add <user> [--role <role>] [--eng <id>]` | owner, admin | add someone: `operator` (default), `viewer` or `owner` |
| `ss eng user remove <user> [--eng <id>] [--yes]` | owner, admin | remove someone |
| `ss eng team add <team> [--role <role>] [--eng <id>]` | owner, admin | give a team access: `operator` (default) or `viewer` |
| `ss eng team remove <team> [--eng <id>] [--yes]` | owner, admin | take it away |
| `ss eng archive <id> [--yes]`, `restore <id>`, `export [<id>] [-o, --output <file>]` | admin | [archiving](../admin/engagements.md#archive) |
| `ss user create <name> [--admin]` | admin | create a user (prints a temporary password); `--admin` makes them an admin |
| `ss team list [--json]` | admin | teams and their members |
| `ss team create <team>` | admin | create a team |
| `ss team add <team> <user>…` | admin | add people to a team |
| `ss team remove <team> <user>` | admin | take someone out of a team |
| `ss team delete <team> [--yes]` | admin | delete a team and the access it gave |

`rm` still works as a short name for `remove`. Removing someone, archiving and deleting a team ask first in a terminal (archiving: type the engagement's id). In a script, or anywhere without a terminal, they refuse unless you pass `-y` or `--yes`.

## This machine

| Command | What |
|---|---|
| `ss config [--json]` | [settings](ss-config.md): folders, and how `ss claude`, `ss codex` and `ss terminal` start. `--json` prints them as JSON, anywhere in the arguments. |
| `ss hooks status` | whether Claude Code and Codex have approved ShadowSync's hooks. `--agent claude` or `codex` (default both); `--json`; `--vault <folder>`. |
| `ss version [--json] [--offline]` | the version of `ss`, the plugin it carries and the one in this vault, the server, and the versions the server recommends. `--offline` doesn't ask the server; `ss --version` prints only the version number. |
| `ss update` | install the `ss` version the server recommends, and update the plugin in your vaults ([Keeping ss up to date](../guide/updating.md)) |
| `ss logout` | forget this machine's login; engagement folders stay |
| `ss help [<command>]` | the command overview, or one command's help |

`ss update` options:

| Option | What |
|---|---|
| `--check` | only report |
| `-y`, `--yes` | don't ask for confirmation. Going back to an older version always asks, in a terminal: `--yes` doesn't cover it. |
| `--force` | replace a symlinked `ss` (a developer build) |

## Environment variables

What `ss` reads, and what it sets for agents: [Environment variables](environment.md).

## Exit codes

`0` success, `1` the command failed (or `ss vault check` found problems), `2` bad invocation: an unknown command, option or help topic, a missing or extra argument, an invalid value, or a destructive command run without a terminal and without `--yes`. `ss terminal` exits with the shell's own status.
