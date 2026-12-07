# FAQ

## Can I use it commercially, or at work?

Yes, with one exception. ShadowSync is source-available under FSL-1.1-ALv2, not open source. You may use, copy, modify and share it for any purpose except a Competing Use: making it available to others in a commercial product or service that substitutes for it or offers substantially similar functionality. Internal company use, paid penetration tests and red-team engagements are allowed. Each release becomes Apache-2.0 two years after it is published. The license itself is in each code repository, for example [LICENSE.md in shadowsync-cli](https://github.com/MateoV101/shadowsync-cli/blob/main/LICENSE.md). These docs are CC BY 4.0.

## Where does my data go?

To the ShadowSync server you run. `ss` sends vault files, recorded-terminal logs and broadcasts to your own server over mutual TLS. The server encrypts file contents at rest with a key per engagement; metadata in Postgres (paths, owners, broadcasts, the audit log) isn't encrypted.

Two other places, neither run by ShadowSync:

- **Your agent's provider.** Claude Code talks to Anthropic and Codex to OpenAI, under your own account. ShadowSync doesn't send or proxy this, but vault content your agent reads goes to the model provider.
- **GitHub.** The installer and `ss update` download release files, and the server checks GitHub's API for new releases once a day. Nothing about you or your vaults is sent. Admins can turn the check off.

The Obsidian plugin makes no network requests. Full list: [What ShadowSync sends where](reference/data.md).

## Which AI agents work with it?

Claude Code and Codex. `ss claude` and `ss codex` start them in the vault with the ShadowSync skill, hooks and the `ss-team` MCP tools. Each operator uses their own login and tokens. See [Agents](guide/agents.md) and [Requirements](get-started/requirements.md).

## Can I use it without agents?

Yes. Everything an agent does with the team, you can do by hand: `ss team` to see who is doing what, `ss broadcast` and `ss inbox`, Obsidian to read and write notes, and `ss terminal` to record your own shell (macOS and Linux). Sync works the same. See [By hand or by your agent](guide/agent-team.md#by-hand-or-by-your-agent) and [Recorded terminal](guide/terminal.md).

## Why Obsidian?

An engagement is one folder of Markdown notes with YAML frontmatter, and Obsidian opens that folder as a vault. So ShadowSync syncs files, and people, agents and command-line tools all work on the same files on disk. Obsidian adds what a team needs to find its way around: links between notes, backlinks, properties and the graph. Agents don't need Obsidian open; only five of their tools run inside it. See [The vault](guide/vault.md) and [Vault tools](guide/agent-team.md#vault-tools).

## What are the limits?

Server defaults, which an admin can change ([ss-server](reference/ss-server.md#serve)):

| Limit | Default |
|---|---|
| Largest file | 64 MiB (`--max-file-size`) |
| Live files one user may own, across all engagements | 50 GiB (`--max-user-storage`); uploads past it are refused |
| Broadcasts kept | 30 days (`--broadcast-retention`) |
| Audit log kept | 14 days (`--audit-retention`) |

Each person can send at most 10 broadcasts a minute and 500 a day per engagement ([Broadcasts](guide/broadcasts.md#send-one)).

Platforms:

- **Operators:** macOS and Linux on `amd64` or `arm64`. Windows works with limits, such as no recorded terminal ([Windows, macOS and Linux](components/cli/platforms.md)). Obsidian desktop 1.5.0 or newer.
- **Server:** Linux with Docker and Docker Compose, or Portainer ([Requirements and ports](get-started/requirements.md)).

Security limits, such as agents running as your OS user, are in [Known limits](reference/security.md#known-limits).
