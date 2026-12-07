# Sync and conflicts

Sync is automatic. Opening the vault in Obsidian, or the first `ss claude`, `ss codex` or `ss terminal` in it, starts `ss sync --watch` in the background. You rarely need to run it yourself.

```bash
ss sync            # sync once now, and fetch new broadcasts
ss sync --watch    # keep syncing (what the background sync runs)
ss sync --start    # start background sync unless it is running
ss sync --now      # make the background sync sync right away (also ends a wait to retry)
ss sync --allow-deletes   # let through deletions sync is holding back (below)
ss status          # this folder's sync state (--json for scripts)
```

With `--watch`, `--interval` sets how often local edits are scanned (default 3s), and `--settle` how long a changed file must stay unchanged before it's uploaded (default 3s; `0` uploads at once). Set `SS_NO_BACKGROUND_SYNC=1` to stop agents, terminals and Obsidian from starting background sync on this machine.

The background sync keeps running after Obsidian or the agent exits. It logs to `.shadowsync/sync.log` (each start moves a log over 4 MiB to `sync.log.1`, keeping one) and writes its current state (syncing, with progress; up to date; offline; stopped; deletions on hold) to `.shadowsync/status.json`. The [Obsidian plugin](../components/obsidian/status-bar.md#sync-status) shows that state in its status bar.

![ss status](../assets/screenshots/terminal-status.png)

## How it works

- Each cycle pulls remote changes, then pushes local ones. The server orders all changes; clients' clocks are never trusted.
- **Live updates:** the background sync keeps an event stream open, so a teammate's change arrives within about a second. It also scans for local edits every 3 seconds.
- **Files that are still changing wait.** A file is uploaded once it has stopped changing for a few seconds (longer for big files), or at the latest every 2 minutes. A script rewriting a large JSON file every second doesn't upload every version.
- Only one sync runs per vault.

## Files you can't write

Teammates' files are written read-only. If you edit, create or delete a file where you can't write, the change is reverted on the next sync and your version is kept in `.shadowsync/rejected/<time>/`, also when the file was deleted on the server. The server never sees it.

## Conflicts

Two edits to the same file between syncs, most often two people editing the same `facts/` page:

- **Notes** (`.md`, `.markdown`, `.txt`, up to 1 MiB) are **merged** line by line against the last synced version. If the edits touch different, non-adjacent lines, both land and nobody sees a conflict.
- **Same or adjacent lines, other file types:** the server's version wins, and yours is kept next to it as `name.conflict-<device>-<time>.md`, which syncs like any other file. A very long name is shortened so the copy's name fits in 255 bytes. If your copy can't be saved, your file is left as it is, the server's version waits, and sync logs it and tries again on the next cycle. No conflict markers are ever written into notes.
- A local edit wins over a remote delete.

## Renaming

Renaming a file or folder syncs as a delete of the old name and an upload of the new one. Changing only the case of a name (`Report.md` to `report.md`) works the same way: sync deletes the old name on the server first, then uploads the new one, so the server never sees both. If the old name can't be deleted yet (a teammate changed it meanwhile), both are left as they are and sync tries again on the next cycle.

## Mass deletes are held

A file is deleted on the server only when sync is sure it is gone. Two safeguards stop a moved or unmounted folder from wiping the team's files:

- **Unknown, not deleted.** A synced file whose folder is now a symlink, a Windows junction, a file or unreadable, or that is still on disk under another name, is left alone on the server. Sync logs it once and skips it until the folder is normal again. The vault folder itself may be a symlink: sync resolves it first.
- **The delete breaker.** When one sync would delete more than a quarter of the vault's synced files and at least 10, or every synced file of a top-level folder (`context/`, `facts/` …) that has 3 or more, sync deletes none of them. It logs what it is holding back, `ss status` and the Obsidian status bar show **Deletes on hold**, and everything else keeps syncing.

If you did mean to delete them, run `ss sync --allow-deletes` in the vault. It approves exactly the deletions on hold (if more files vanish in the meantime, sync holds again and asks for a new approval). If you didn't, put the files back, and the hold clears by itself.

## Lost sync state

If `.shadowsync/` is lost or damaged (a restored backup, a copied folder), the vault re-syncs from a snapshot and asks the server for each local file's past versions. A file matching a past version is just an old copy and is updated quietly; only content the server has never seen counts as a local edit.

## Limits

- Files over the server's size limit (64 MiB by default) are skipped once with a warning.
- Skipped symlinks and file names the server doesn't accept are logged once, and again only if they come back.
- Symlinks are never followed: sync refuses to write, read, delete or move anything through a symlinked folder (or a Windows junction), and it does all of its file work through a handle on the vault folder that can't leave it, so a change from the server can't reach files outside the vault, and nothing outside it is uploaded.
- A teammate's file that lands where you have a folder or symlink of the same name is skipped and logged; the rest keeps syncing, and the file arrives once the path is free.
- NFD file names are normalized; names that differ only in case are refused.
