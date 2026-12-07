# ss CLI

`ss` is the one program each operator runs. It logs the machine in, keeps each engagement's vault in sync, starts Claude Code and Codex with the engagement's skill and team tools, records terminals, sends and receives team broadcasts, and sets up Obsidian. Admins also use it to manage users, teams and engagements.

Source and releases: [shadowsync-cli](https://github.com/MateoV101/shadowsync-cli) on GitHub.

![ss help](../../assets/screenshots/terminal-help.png)

## Install, update, remove

| Task | How |
|---|---|
| Install | one line on macOS, Linux or Windows: [Install ss](../../get-started/install.md) |
| Update | `ss update`, to the version your server recommends: [Keeping ss up to date](../../guide/updating.md) |
| Check the version | `ss version` |
| Uninstall | [Install ss → Uninstall](../../get-started/install.md#uninstall) |

## Commands

All commands and flags: [ss commands](../../reference/ss.md). `ss help <command>` shows details and examples; `ss` on its own in a terminal opens the home screen.

## Settings

Per-machine settings (where engagement folders go, default agent arguments, which shell to record) are set with [`ss config`](../../reference/ss-config.md) or in the [Obsidian plugin's settings](../obsidian/settings.md). Environment variables `ss` reads and sets: [Environment variables](../../reference/environment.md).

## Where things are

| What | Where |
|---|---|
| The program | `~/.local/bin/ss` plus the `shadowsync` link to it (macOS, Linux) or `%LOCALAPPDATA%\Programs\ShadowSync\ss.exe` (Windows), from the installer |
| Login and settings ("ss home") | `~/Library/Application Support/shadowsync` (macOS), `~/.config/shadowsync` (Linux), `%AppData%\shadowsync` (Windows), or `$SS_HOME` |
| Engagement folders | `~/ShadowSync/<engagement>` by default |
| Per-vault state | `.shadowsync/` in each vault: [Files ss keeps](files.md) |

## Bundled with it

- **The `shadowsync` agent skill**, installed into each vault's `.claude/skills/` or `.codex/skills/` when an agent starts.
- **The Obsidian plugin**, installed into each vault by `ss open`. Its version moves with `ss`.

Differences between systems: [Windows, macOS and Linux](platforms.md).
