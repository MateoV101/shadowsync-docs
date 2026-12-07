# What ShadowSync sends where

What leaves an operator's machine, what the server stores, and what's encrypted.

## From your machine

| What | To | Notes |
|---|---|---|
| Vault files: content, path, deletes | your ShadowSync server (8443, mutual TLS) | every synced file. Not `.obsidian/`, `.trash/`, `.shadowsync/`, `not-synced/` folders, agent configuration or symlinks. |
| Recorded-terminal logs | the server, as files in `operators/<you>/collected/raw/log/` | commands and output run inside engagement folders, secrets redacted |
| Broadcasts you or your agents send | the server | kept 30 days |
| Your device's public key, at login and renewal | the server (8444) | the private key never leaves the machine |
| The `ss` and plugin version, and your OS and architecture | the server, with each request | shown on the Devices page (admins see every device, members their own) |
| Questions about which files you may write | the server | paths only |
| Downloads for the installer and `ss update` | GitHub: release files of `shadowsync-cli` and `shadowsync-obsidian-plugin`, and GitHub's asset redirect hosts | nothing about you or your vaults is sent |
| What your agent reads and writes | Anthropic (Claude Code) or OpenAI (Codex), under **your** account | ShadowSync doesn't send or proxy this; your agent does, like it would in any folder. Vault content the agent reads goes to the model provider. |

The Obsidian plugin makes no network requests and opens no ports. The agents' vault tools talk to it through files in `bridge/` in the [ss home](../components/cli/files.md#the-ss-home), outside the vault.

## On the server

| What | Where | Encrypted at rest |
|---|---|---|
| File contents and archives | SeaweedFS or another S3 store (or `/data/blobs`) | yes: AES-256-GCM with a key per engagement; object names are HMACs |
| File paths, owners, sizes, hashes, versions, the change log | Postgres | no |
| Broadcasts (title, body, sender, note path) | Postgres, 30 days | no |
| Audit log: who, what, which path, from which device or console session, allowed or denied | Postgres, 14 days | no |
| Users: name, bcrypt password hash, admin flag; sessions | Postgres | passwords are hashed |
| Devices: certificates, last seen, `ss` and plugin version | Postgres | no |
| Engagement keys | Postgres | wrapped by the master key |
| CA and server certificate | `/data` | no; protect the volume |

The master key isn't stored in any of these: it's a separate file or secret. See [Storage and encryption](../admin/storage.md).

## From the server

| What | To | When |
|---|---|---|
| A list of releases of `shadowsync-server`, `shadowsync-cli` and `shadowsync-obsidian-plugin`, with their `release.json` and `checksums.txt` | GitHub's API (`api.github.com`) | once a day, and on **Check now**; never when the check is off |

Nothing about users, engagements or files is sent, and the requests carry no login.

## In your browser

The console keeps three things in the browser's local storage: the theme, the last username you signed in with, and (for admins) which alerts were acknowledged. Never the password.
