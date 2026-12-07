# Requirements and ports

## Operator machines

| What | Needs |
|---|---|
| System | macOS or Linux (`amd64` or `arm64`). Windows works with limits: no recorded terminal, and the Obsidian plugin needs a custom terminal command. See [Windows, macOS and Linux](../components/cli/platforms.md). |
| `ss` | 1.0.0 or the version your server recommends ([Install ss](install.md)) |
| Obsidian | the desktop app, 1.5.0 or newer. Not needed for agents or the recorded terminal, only to read and edit the vault in Obsidian. |
| Agents | [Claude Code](https://docs.anthropic.com/en/docs/claude-code) and/or [Codex](https://github.com/openai/codex), installed, on your `PATH` and logged in with your own account. A recent version: ShadowSync relies on their hooks. |
| Shell for `ss terminal` | zsh or bash (macOS's bash 3.2 works) |
| Network | the server's ports 8443 and 8444; 8445 for the web console in a browser |

ShadowSync doesn't pay for or proxy your agents: each operator's Claude Code or Codex uses their own login and tokens.

## Server

| What | Needs |
|---|---|
| Host | Linux with Docker and Docker Compose, or Portainer |
| Containers | `ss` (the server), `postgres` (Postgres 17 by default) and `seaweedfs` (file contents, over S3). Only `ss` publishes ports. |
| Disk | the engagements' files, their older versions and archives (encrypted, deduplicated), plus Postgres |
| Outbound | optional: `api.github.com` and `github.com` for the daily update check. Turn the check off on servers without internet ([Versions and updates](../admin/updates.md)). |

## Ports

| Port | What | Who connects |
|---|---|---|
| 8443 | Vault API, mutual TLS (each device presents its own certificate) | `ss` |
| 8444 | Device login, certificate renewal, `/v1/health` | `ss`, monitoring |
| 8445 | Web console and these docs (`/docs/`) | browsers |

- **Bind to the VPN.** `SS_BIND` sets the interface for 8443 and 8444, and `SS_CONSOLE_BIND` for 8445. Both default to loopback, so nothing is reachable until you choose.
- **Keep the console private.** Reach it over SSH or a VPN rather than the internet.
- **Behind nginx or another proxy**, only 8445 (the console) can be terminated at the proxy. 8443 and 8444 must be passed through untouched (TLS passthrough): `ss login` and certificate renewal check the server's own certificate on 8444 against the fingerprint in the device code, and the server identifies each device from its client certificate on 8443.
- **Firewall**: allow 8443 and 8444 from the operators' network, 8445 from wherever admins and users open the console. Postgres and SeaweedFS stay on an internal Docker network with no published ports.

## Building from source

Go 1.27.4 or newer for `ss` and `ss-server`; Docker for the test database. See the repository READMEs: [shadowsync-cli](https://github.com/MateoV101/shadowsync-cli#readme), [shadowsync-server](https://github.com/MateoV101/shadowsync-server#readme).
