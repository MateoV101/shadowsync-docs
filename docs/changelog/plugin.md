# Obsidian plugin changelog

The ShadowSync plugin that `ss open` installs in each vault. [Releases on GitHub](https://github.com/MateoV101/shadowsync-obsidian-plugin/releases).

## 1.0.0

The first release.

- Starts background sync when the vault opens, and shows its state in the status bar, with notifications for large syncs, conflicts and lost connections.
- Ribbon menu and commands to open Claude Code, Codex, the recorded terminal, a plain terminal, the vault folder or the plugin's settings.
- A guided tour when a vault first opens: the ribbon and status-bar menus, the vault's folders, `engagement/scope.md`, team broadcasts, the command palette, and the settings (sync, agent configuration, default arguments and environment variables, workspace). Replay it with **ShadowSync: Show the tour** or **Show the tour** in the settings header; both open the welcome first.
- Hook approval pop-up before an agent starts, until Claude Code or Codex has approved ShadowSync's hooks.
- Team broadcasts: pop-ups, an unread count, the list of the last 30 days, and a form to send one.
- Settings for sync, notifications, how agents start and where vaults go, shared with `ss config`.
- A header with the plugin, `ss` and server versions, and an **Update** button when a newer `ss` is recommended.
- Read-only views for recorded-terminal logs and captured output.
- Turns off Obsidian's built-in Sync in the vault when it isn't connected.
- Runs `vault_move`, `open_file`, `active_file_get_path`, `command_list` and `command_execute` for the agents' `ss-team` server, through files in the ss home, outside the vault. No port and no key. [Tools for agents](../components/obsidian/index.md#tools-for-agents)
