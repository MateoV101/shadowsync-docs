# Status bar and menus

## Sync status

When the vault opens, the plugin starts background sync (`ss sync --start`) unless it is already running. The setting **Automatic sync** turns this off. The sync keeps running after Obsidian closes, so agents' work keeps syncing.

The status bar at the bottom right shows an icon and a short label:

| Icon | Label | Meaning |
|---|---|---|
| synced (green) | **Up to date** | connected and caught up; the tooltip says whether live updates are on and when it last synced |
| syncing, spinning | **Syncing 12/340** and a progress bar | downloading or uploading files |
| syncing, spinning | **Starting sync…** | the plugin just started background sync |
| synced | **Syncing in the background** | sync is running, but was started by an older `ss` that reports no progress |
| download (orange) | **Update needed** | this `ss` isn't accepted by the server any more; click it to run `ss update --yes` |
| syncing, slowly turning (orange) | **Deletes on hold** | many files vanished at once, so sync deleted none of them on the server ([why](../../guide/sync.md#mass-deletes-are-held)); put them back, or run `ss sync --allow-deletes` |
| syncing, slowly turning (orange) | **Offline, retrying** | the server can't be reached; sync carries on when it can |
| syncing, slowly turning (red) | **Sync error, retrying** | the last sync failed; the tooltip says why |
| syncing, slowly turning (red) | **Sync stopped** | background sync stopped, for example because the device must be re-linked or the engagement was archived; the tooltip says why |
| syncing, slowly turning (red) | **Sync off** | the plugin can't run `ss`; the tooltip says why |
| sync off (grey) | **Sync not running** | click it to start sync |

The tooltip also counts unread team broadcasts.

![The status bar when the server needs a different ss](../../assets/screenshots/obsidian-status-update.png){ .shot width="280" }

**Notifications** (setting: *Sync notifications*): a progress notification with a bar for large syncs, then *Sync complete* with what it pulled and pushed; *Sync conflict* when a file changed here and elsewhere; *File ownership conflict* when a change to a file you can't edit was undone; *Can't reach the server* (with *Retry now*) when the server doesn't answer, and *Reconnected* when it's back. Everyday small syncs stay quiet.

Clicking the status bar opens a menu:

![The status-bar menu with an update](../../assets/screenshots/obsidian-update-menu.png){ .shot width="360" }

| Entry | What it does |
|---|---|
| **Update to ss 1.0.1** | only when the server recommends a newer `ss` or plugin: runs `ss update --yes` ([updating](index.md#updating)) |
| **Sync now** / **Start sync** | sync right away, or start background sync when it isn't running |
| **Engagement status** | files, operators, who owns what, the device certificate (`ss status --json`) |
| **Sync activity** | the sync log as a live list you can filter by level, or as raw text |
| **Team broadcasts** | the last 30 days of [broadcasts](#team-broadcasts) |
| **Broadcast to team…** | send one |
| **ShadowSync settings…** | opens [Settings → ShadowSync](settings.md) |

## Ribbon menu

Click the ShadowSync icon in the left ribbon:

| Entry | What it does |
|---|---|
| **Open folder** | the vault folder in Finder or your file manager |
| **Open terminal** | a plain terminal in the vault, not recorded |
| **Open hooked terminal** | `ss terminal`: a [recorded terminal](../../guide/terminal.md) |
| **Open Claude Code** | `ss claude` in a terminal (hide it in settings) |
| **Open Codex** | `ss codex` in a terminal (hide it in settings) |
| **ShadowSync settings…** | opens [Settings → ShadowSync](settings.md) |

![The ShadowSync ribbon menu](../../assets/screenshots/obsidian-ribbon-menu.png){ .shot width="300" }

It opens Terminal or iTerm2 on macOS, `x-terminal-emulator` on Linux, or a custom command you set (the only option on Windows). Before it opens Claude Code or Codex, it checks that the agent has approved ShadowSync's hooks, and if not, shows the [hook approval](hooks.md) pop-up.

## Commands

The same actions, plus **Show team status** (`ss team`), **Show team broadcasts**, **Broadcast to team…**, **Open ShadowSync settings** and **Show the tour**, are in the command palette (++cmd+p++), where you can bind hotkeys under **Settings → Hotkeys**.

## Team broadcasts

When a teammate or their agent sends a [team broadcast](../../guide/broadcasts.md), a pop-up appears in the top right. It shows who sent it, the title, the start of the details and, when the broadcast points to a note, *Open note*. Critical broadcasts stay until you close them; the others go after a few seconds. More than three at once become one summary.

The status bar counts unread broadcasts (in red while any is high or critical); one an agent has already shown you counts as read. **Show team broadcasts** lists the last 30 days with severity, kind, sender and note, and updates live. **Broadcast to team…** sends one: title, details, kind, severity, and the note it points to (by default the one open now). It asks again before sending text that looks like a key or password. Viewers can read broadcasts but not send them.

![Team broadcasts](../../assets/screenshots/obsidian-broadcasts.png){ .shot }

Broadcasts you send by hand don't pop up on any of your machines; ones your own agents send do, marked *Your claude* or *Your codex*. Everything is shown as plain text.

Settings: *Broadcast notifications* turns the pop-ups off, and *Minimum severity* (default: medium and above) hides the minor ones. The list and the unread count still show everything.

## Log and output views

The plugin opens recorded-terminal logs (`.jsonl`) and captured output (`.out`) in read-only views: one row per command, with its output and exit status.

![A recorded-terminal log in the log view](../../assets/screenshots/obsidian-log-view.png){ .shot }
