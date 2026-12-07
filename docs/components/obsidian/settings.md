# Plugin settings

**Settings → ShadowSync**: Obsidian's settings, under *Community plugins*, or **ShadowSync settings…** at the bottom of the status-bar and ribbon menus. The header shows the versions of the plugin, `ss` and the server as three badges, and **Show the tour**, which opens the welcome again, and a notice (**Update available** or **Update needed**) with an **Update** button when the server recommends a newer `ss` or plugin ([updating](index.md#updating)).

![Settings → ShadowSync](../../assets/screenshots/obsidian-settings.png){ .shot }

## Sync

| Setting | What | Default |
|---|---|---|
| **Automatic sync** | start background sync when Obsidian opens; it keeps running after Obsidian closes | on |
| **Sync notifications** | progress for large syncs, conflicts, and losing or regaining the server | on |
| **Broadcast notifications** | a pop-up when a teammate or their agent broadcasts a finding, data or a note | on |
| **Minimum severity** | broadcasts below this get no pop-up; they still show in Team broadcasts | medium and above |
| **Sync status** | background sync's current state, with *Sync now* or *Start sync* | |

## Agent configuration

One card each for **Claude Code** and **Codex**:

- *Show in ribbon menu*;
- *Executable* (empty: from your PATH);
- *Default arguments*, always passed first; what you type after `ss claude` still wins;
- environment variables (values are written, never shown);
- a command preview (*Full command* shows `ss claude --dry-run`);
- *Reset to defaults*.

And **Hooked terminal**: which zsh or bash the [recorded terminal](../../guide/terminal.md) uses.

![Agent configuration](../../assets/screenshots/obsidian-settings-agents.png){ .shot }

These are the same settings as [`ss config`](../../reference/ss-config.md), in the same file.

## Workspace

- **Engagement directory**: where `ss open` creates new vaults (`ss config vaults-dir`).
- **Terminal application**: where terminals, Claude Code and Codex open: Terminal or iTerm2 on macOS, `x-terminal-emulator` on Linux, or a custom command with `{cmd}` where the command goes. On Windows only the custom command works.

![Workspace settings](../../assets/screenshots/obsidian-settings-workspace.png){ .shot }

## Advanced settings

- **Path to ss**: the absolute path of `ss`, set by `ss open`.
- **SS_HOME**: only if you keep your ShadowSync login somewhere other than the default.
- Where `ss config` keeps its file.

These settings live on the machine, never in the vault, so no teammate can change how your agent starts.
