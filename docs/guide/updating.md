# Keeping ss up to date

Your server decides which version of `ss` your team runs. It checks GitHub for new releases once a day, and tells `ss` and the Obsidian plugin which version it recommends: the newest one it's compatible with.

## See your versions

```bash
ss version
```

![ss version](../assets/screenshots/terminal-version.png)

It shows:

- this `ss`;
- the ShadowSync plugin in the vault you're in (installed, and the one bundled in this `ss`);
- the server's version, and the `ss` and plugin versions it recommends;
- whether an update is available, or this `ss` is older than the server accepts.

`ss version --json` prints the same for scripts, and `ss version --offline` skips asking the server. `ss --version` prints only the version number.

The `ss` home screen says so too: "update available: 1.1.0, run ss update", or "this server needs ss 1.0.1: run ss update".

![The home screen with an update available](../assets/screenshots/terminal-home-update.png)

## Update

```bash
ss update            # install the version the server recommends
ss update --check    # only report
ss update --yes      # don't ask
```

![ss update --check](../assets/screenshots/terminal-update-check.png)

`ss update`:

1. Asks the server which version it recommends for this system.
2. Downloads it over HTTPS from GitHub, and nowhere else: only that version's release files under `github.com/MateoV101/shadowsync-cli/releases/download/…` (`shadowsync-obsidian-plugin` for the plugin), plus the hosts GitHub redirects release downloads to. The owner is built into `ss`, so a server can point it at a version but not at someone else's file.
3. Reads that release's `checksums.txt` from GitHub itself and checks the download's SHA-256 against it. If the server's checksum disagrees with GitHub's, it stops. It then checks that the new `ss` runs and reports the expected version, and only then replaces the old one in a single step (on Windows, the old one is kept as `ss.exe.old`).
4. Updates the plugin in your vaults (only to a newer version).
5. Restarts running background syncs so they use the new `ss`. On Windows it doesn't: start sync again from Obsidian (**Start sync**) or with `ss sync --start` in the vault.

Reload Obsidian (or quit and reopen it) to load the new plugin.

| Option | What |
|---|---|
| `--check` | report what would change, install nothing |
| `--yes` | don't ask for confirmation |
| `--force` | replace a symlinked `ss` (a developer build), which is otherwise refused |

### Going back

If the server doesn't accept your `ss` (for example you installed the newest release, which needs a newer server than your team runs), the recommended version can be lower than yours. `ss update` then asks "Your server doesn't accept ss 1.1.0. Install 1.0.1 instead?" and goes back. A newer `ss` the server still accepts is left alone.

### If ss is too old

When this `ss` is older than the server accepts, `ss` says so after `ss login`, in `ss version` and on the home screen, and the plugin's status bar shows a warning. Run `ss update`.

Without a terminal attached (in a script), `ss update` doesn't ask: add `--yes`.

Going back to an older `ss` (when the server doesn't accept this one) always asks, even with `--yes`, and needs a terminal. The plugin's **Update** button only installs newer versions.

## From Obsidian

The plugin's settings header shows three badges: **plugin 1.0.0**, **ss 1.0.0**, **server 1.0.0**. When the server recommends a newer `ss` or plugin, a notice there (**Update available**, or **Update needed** when this `ss` isn't accepted) has an **Update** button, which runs `ss update --yes` and shows the result. The status-bar menu offers the same as **Update to ss 1.0.1**. When the update is needed, the status bar itself shows **Update needed**; click it to update. If the plugin changed, the result offers **Reload Obsidian**. See [Obsidian plugin](../components/obsidian/index.md#updating).

![The plugin settings with an update notice](../assets/screenshots/obsidian-settings.png){ .shot }

## Reinstalling instead

The [one-line installer](../get-started/install.md) always takes the newest release from GitHub, which can be newer than your server accepts. Prefer `ss update` once you're logged in; it picks the version your server recommends.
