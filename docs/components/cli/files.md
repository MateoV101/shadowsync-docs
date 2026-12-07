# Files ss keeps

`ss` keeps two kinds of local state: its home folder (your login and settings, one per machine) and a `.shadowsync/` folder in each vault. Neither is ever synced. You rarely need to touch them; this page is for troubleshooting.

## The ss home

`~/Library/Application Support/shadowsync` on macOS, `~/.config/shadowsync` on Linux, `%AppData%\shadowsync` on Windows. `SS_HOME` moves it.

| File | What |
|---|---|
| `profile.json` | the server, your user name and this device's ID |
| `cert.pem`, `key.pem`, `ca.pem` | this device's certificate and private key, and the server's CA. The key never leaves the machine. |
| `config.json` | [`ss config`](../../reference/ss-config.md): where vaults go, the engagement → folder map, launch defaults |
| `agent/<engagement>-claude-mcp.json` | Claude Code's MCP configuration for that engagement: the `ss-team` server |
| `renew.lock` | makes sure only one `ss` renews the certificate at a time |
| `bridge/<id>/` | requests from the agents' vault tools to the Obsidian plugin, and its answers, while they're in progress. One folder per vault (`<id>` is the first 16 hex characters of the SHA-256 of the vault's real path), readable by you only. It's outside the vault so that nothing with write access to the vault can send Obsidian requests. |

`ss logout` removes all of these, and the folder itself once it's empty.

## .shadowsync/ in each vault

| Path | What |
|---|---|
| `vault.json` | binds the folder to one engagement and user. Every `ss` command finds the vault by walking up to it. |
| `role` | your role on the engagement, cached for offline use |
| `state.json`, `state.json.bak` | sync state: what was last synced, and the server's change cursor |
| `base/` | the last synced version of each note, used to merge two edits line by line |
| `tmp/` | downloads and merges in progress |
| `rejected/<time>/` | your changes to files you can't write, kept after sync reverted them |
| `sync.lock` | held by the one sync running for this vault |
| `sync.pid` | the process ID of background sync (`ss sync --watch`). The installer and `ss update` use it to restart sync on the new `ss`. |
| `sync.log` | background sync's log; **Sync activity** in Obsidian shows it |
| `status.json` | background sync's current state (syncing with progress, up to date, offline, error, stopped), the last cycle's counts, unread broadcasts, and the `ss` version and update notice. The Obsidian plugin's status bar reads it. |
| `sync.now` | touched by `ss sync --now` to wake background sync |
| `inbox.jsonl` | the team broadcasts this machine has received, one per line |
| `inbox.json` | the newest broadcast ID the server has reported |
| `inbox.cur/` | one read position per reader: each agent conversation, `ss inbox`, and the Obsidian plugin |
| `inbox.read` | the shared "read" mark: broadcasts up to here count as read for people (Obsidian's unread count and `ss inbox`) |
| `inbox.lock` | serialises changes to the inbox files |
| `agents/` | one small file per running agent conversation: its process and whether it's busy or idle. Background sync uses it to hand broadcasts to idle Codex sessions. |
| `inbox.wait/` | locks held by Claude Code's background wait hooks (`ss inbox --wait`), one per conversation |
| `search-misses.jsonl` | one line per agent `vault_search` that found nothing or stopped early at its limits: time, query, alternatives, filters, result count and `truncated`. It keeps about the last 1 MB, trimming the oldest lines, and never leaves this machine. It's the evaluation set for improving search ([Missed searches](../../guide/agent-team.md#searching)). |

Deleting `.shadowsync/` doesn't lose work: the next `ss open` binds the folder again, and sync recovers from a snapshot without re-uploading old copies ([Lost sync state](../../guide/sync.md#lost-sync-state)). Delete it only with background sync stopped.
