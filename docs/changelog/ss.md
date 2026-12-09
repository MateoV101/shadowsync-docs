# ss CLI changelog

The `ss` command on each operator's machine. [Releases on GitHub](https://github.com/MateoV101/shadowsync-cli/releases).

## 1.0.1

- **`shadowsync update` works on macOS.** `ss update` refused to run through the `shadowsync` link the installer adds. It now only refuses links other than `shadowsync` → `ss` (development installs), unless you pass `--force`, and checks this the same way on macOS, Linux and Windows. Works with ss-server 1.0.0 and plugin 1.0.0.

## 1.0.0

The first release.

- One-line installers for macOS, Linux and Windows, with checksum verification, offline install from an archive, and version pinning. On macOS and Linux they also add `shadowsync`, the same command under a name that doesn't clash with iproute2's `ss`.
- `ss login` with a device code; `ss open` sets up an engagement folder, syncs it and configures Obsidian.
- Background sync with live updates, line-by-line merge of notes, conflict copies, reverted writes kept aside, and recovery from lost sync state.
- `ss claude` and `ss codex`: the `shadowsync` skill, the `ss-team` MCP server, environment instructions, a scrubbed environment and deny rules.
- Team broadcasts: `ss broadcast`, `ss inbox`, hooks that deliver them to agents at their next step, wake idle agents and brief new conversations; `ss hooks status`.
- `ss terminal`: a recorded zsh or bash, with secrets redacted (macOS and Linux).
- `ss team` and the agents' `team_status`: who is doing what, overlaps and scope warnings.
- `ss version` and `ss update`: install the version the server recommends, verify it, update the plugin in your vaults and restart background sync.
- `ss config` for per-machine settings; admin commands for users, teams and engagements.
- **Links follow moves:** `ss open` turns on Obsidian's *Automatically update internal links*, so moving or renaming a note (in Obsidian, or with `vault_move`) updates the links to it, and sets *New link format* to absolute paths, so updated links keep the vault's full-path form.
- **Vault tools for agents:** `ss-team` can search, read and write the vault's notes: `vault_search`, `vault_read`, `vault_list`, `vault_get_document_map`, `tag_list`, `vault_read_binary`, `vault_write`, `vault_append`, `vault_patch`, `vault_delete` and `vault_copy`. They work without Obsidian. `vault_move`, `open_file`, `active_file_get_path`, `command_list` and `command_execute` go through the ShadowSync plugin when Obsidian is open. Nothing needs installing from Obsidian's community plugins. [Vault tools](../guide/agent-team.md#vault-tools)
- **Rules:** the tools stay inside the vault, never touch ignored folders or agent files, refuse writes in other operators' folders, give viewers only the reading tools, `open_file` and `active_file_get_path`, never return a `## Secret` section, and label every result with how far to trust it.
- **Better vault search:** `vault_search` ranks with BM25 (title, path and `aliases` first, then frontmatter, then the body), matches any of the words by default with notes that have all of them far ahead, and keeps `match: "all"` for strict matching. Agents pass up to 8 `alternatives` (other phrasings, acronyms, tool names) in one call, and each result says which phrasing found it in `matched_by`. `fields` filters take `>`, `>=`, `<` and `<=` on ISO dates and severities. Searches that find nothing or stop early are logged to `.shadowsync/search-misses.jsonl`, which stays on your machine. [Searching](../guide/agent-team.md#searching)
- **Links resolve like Obsidian:** a full path matches exactly, and a bare name only when one file has it, so a bare `[[status]]` never matches every operator's `status.md` at once. Links in frontmatter properties count too. [Links](../guide/agent-team.md#links)
- **Typed relations:** the `shadowsync` skill's asset, finding and credential templates put their links in frontmatter properties (`affects`, `evidence`, `valid_on`, `obtained_via`, `related`, `findings`, `credentials`), with `verified: false`, `verified_by`, `observed`, `last_verified` and `aliases`. Only a person sets `verified: true`. [Properties and relations](../guide/vault.md#properties-and-relations)
- **`ss vault check`** lists missing frontmatter, relations and links that don't resolve, findings and credentials with no evidence, duplicate host pages, conflict copies and unreadable raw file names; it exits 1 when it finds any. Agents get the same report from the new `vault_check` tool, and `vault_neighbors` shows a note's links one or two hops out. [ss vault check](../reference/ss.md#ss-vault-check)
