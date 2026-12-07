# Obsidian plugin

ShadowSync's own Obsidian plugin keeps the vault synced and shows its state, launches Claude Code, Codex and the recorded terminal, shows team broadcasts, and opens command logs. Desktop only (Obsidian 1.5.0 or newer).

Source: [shadowsync-obsidian-plugin](https://github.com/MateoV101/shadowsync-obsidian-plugin) on GitHub.

![The acme-corp vault in Obsidian](../../assets/screenshots/obsidian-vault.png){ .shot }

## How it's installed

You don't install it from Obsidian's community plugins: it isn't listed there. `ss` carries a copy of the plugin, and `ss open <engagement>` installs it into the vault's `.obsidian/plugins/shadowsync/` and configures it (including the absolute path to your `ss`).

On first open, Obsidian asks whether to trust the vault's plugins: choose **Trust author and enable plugins**. It's safe here because `.obsidian/` is never synced, so the plugins in it were put there by your own `ss`, not by a teammate.

## What's in it

- [Status bar and menus](status-bar.md): sync status and notifications, the ribbon menu, commands, team broadcasts, the log and output views.
- [Settings](settings.md): sync, notifications, how agents start, where vaults go.
- [Hook approval](hooks.md): the pop-up that gets Claude Code and Codex to approve ShadowSync's hooks.

The first time a vault opens, a welcome offers a guided tour: the ribbon menu and the status-bar menu (shown as previews beside them), the vault's folders, `engagement/scope.md`, team broadcasts, the ShadowSync commands in the command palette, and then the plugin settings, which it opens itself: sync, agent configuration, default arguments and environment variables, and the workspace. If an element is hidden (a collapsed sidebar, say), that step shows in the middle of the window instead. Whether you've seen it is kept in the plugin's settings for that vault; **Don't show this again** is kept in Obsidian's local storage on this machine, for every vault. Replay it with **ShadowSync: Show the tour** or **Show the tour** in the settings header; both open the welcome first.

## Updating

The plugin version comes with `ss`:

- `ss update` and the [installer](../../get-started/install.md) update the plugin in every vault that has it, only to a newer version.
- `ss open` replaces an older copy in that vault.

Reload Obsidian afterwards (or quit and reopen it) to load the new version.

The settings header shows the plugin, `ss` and server versions. When the server recommends a newer `ss` or plugin, a notice there offers **Update**, which runs `ss update --yes` and shows the result, with **Reload Obsidian** when the plugin changed. The status-bar menu has the same as **Update to …**, and when this `ss` isn't accepted any more the status bar shows **Update needed**. See [Keeping ss up to date](../../guide/updating.md).

## Removing

Delete `.obsidian/plugins/shadowsync` in the vault, or turn it off under **Settings → Community plugins**. Background sync it started keeps running until you stop it ([Uninstall](../../get-started/install.md#uninstall)). The next `ss open` installs it again.

## What it runs and touches

- It runs one program: the local `ss`, at the absolute path `ss open` wrote into its settings, with fixed arguments. It refuses a path that isn't absolute, isn't named `ss`, isn't executable, or is inside the vault.
- On an agent's request, it moves and opens notes and runs Obsidian commands ([Tools for agents](#tools-for-agents)).
- It never reads note content, makes no network requests itself and opens no ports.
- It reads `.shadowsync/status.json`, `sync.log` and the broadcast inbox that `ss` keeps there, and shows them as plain text. It writes its own read cursor (`.shadowsync/inbox.cur/plugin`), the shared read mark (`.shadowsync/inbox.read`) and its answers to the agents' requests in the [bridge folder](#tools-for-agents).
- It turns off Obsidian's built-in Sync core plugin in the vault when Sync isn't connected, so its unused "not connected" icon goes away and engagement notes can't end up in a second sync service. If you've connected the vault to Obsidian Sync, it leaves Sync alone.
- A custom terminal command is stored on the device (Obsidian's local storage), never in the vault, so files in the vault can't change what the plugin runs.

## Tools for agents

Five of the agents' [vault tools](../../guide/agent-team.md#in-obsidian) run inside Obsidian through this plugin: `vault_move`, `open_file`, `active_file_get_path`, `command_list` and `command_execute`. `ss` writes each request to a folder in the [ss home](../cli/files.md#the-ss-home), `bridge/<id>/`, outside the vault; the plugin carries it out and writes the answer next to it. There's no port and no key. When the vault opens, the plugin asks `ss bridge-dir --vault <vault>` which folder to watch; if that fails, or names a folder inside the vault, it doesn't start the bridge and logs a warning in the developer console.

- `vault_move` renames through Obsidian, so the links to the note are updated (`ss open` turns on *Automatically update internal links* and sets *New link format* to *Absolute path in vault*, so updated links keep the full path). Agents move notes only when you ask.
- The plugin checks each path again, with the same rules as `ss`: it refuses `..`, absolute paths, hidden characters, the folders and agent files the vault tools never touch (in any letter case), and moves from or into another operator's folder.
- It refuses to move a note that a note in another operator's folder links to, because Obsidian would rewrite that teammate's note to update the link.
- `command_execute` runs any command, other plugins' included, and some of them run code. Claude Code asks before each MCP tool that writes, by default; keep it that way.

When Obsidian isn't open on the vault, these five return "Obsidian isn't open on this vault: open it with ss open". The agents' other tools don't need Obsidian.
