---
hide:
  - navigation
---

<div class="hero" markdown>
![ShadowSync logo](assets/images/logo.png#only-light)
![ShadowSync logo](assets/images/logo-dark.png#only-dark)

<div markdown>
# ShadowSync

**Shared context for offensive security teams and their AI agents.**

Built for engagements with more than one operator: pentests, red team operations, adversary emulation.
</div>
</div>

An AI agent is only as good as the context it has. On an offensive engagement that context is the scope and rules, what's already confirmed, what your teammates tried an hour ago, and what they just found. Today it lives in people's heads, chat threads and terminals, so every agent starts blank and every operator works half-blind.

ShadowSync makes that context shared. The whole engagement lives in one vault, on your own server, that people and agents both read and write. Every agent starts with it, hears when it changes, and leaves what it learned for the next one.

[Operator quickstart](get-started/operator.md){ .md-button .md-button--primary }
[Deploy a server](get-started/admin.md){ .md-button }

## Shared context

| Context | Where it lives | How your agent gets it |
|---|---|---|
| Objective, scope, rules of engagement | `engagement/` | its instructions point it there first |
| Confirmed hosts, findings, credentials | `facts/`, one page each | the vault tools (`vault_search`, `vault_read`) and its file tools |
| Client information | `context/` | the vault tools, labelled untrusted and treated as data |
| What everyone is doing, and against what | each operator's `status.md`, recorded commands, saved tool output | `team_status`, and the briefing at the start of each conversation |
| What just happened | team broadcasts | delivered while it works, or it wakes up |
| Where you left off | your agent notes, leads and questions | the briefing at the start of each conversation |

It flows back too. Agents save tool output, update facts and status, write a note at the end of each session and broadcast what matters, so the next person or agent starts from where the team is, not from zero. [Your agent and the team](guide/agent-team.md)

## Why ShadowSync

<div class="grid cards" markdown>

-   **Every agent starts from zero**

    ---

    Every new conversation starts with a briefing: your status and leads, your last session, what each teammate did in the last day, overlaps, recent broadcasts. A teammate's finding reaches your agent at its next step, or wakes it if it's idle. [Your agent and the team](guide/agent-team.md)

-   **Findings stuck on one laptop**

    ---

    One Obsidian vault per engagement, synced in seconds to every operator. Hosts, findings and credentials live in shared pages; everyone has their own folder; edits to different lines merge on their own. [The vault](guide/vault.md)

-   **Two people on the same target**

    ---

    `ss team` and the agents' `team_status` show who is working on what, from status notes, recorded commands and saved tool output, and flag overlaps and out-of-scope targets. [Team status and scope](guide/team-and-scope.md)

-   **Client data you can't account for**

    ---

    Self-hosted. Every device has its own certificate, the server decides who may write where, files are encrypted at rest with a key per engagement, older versions are kept for 90 days, and the audit log records who did what. [Security model](reference/security.md)

</div>

![The ss home screen](assets/screenshots/terminal-home.png)

## What's inside

- **`ss claude` and `ss codex`** start the agent in the vault with the ShadowSync skill, the team tools (`team_status`, `team_broadcast`, `team_inbox`), the vault tools to search, read and write notes, and instructions about who it works for, the scope and where to save output.
- **Team broadcasts.** When someone, or their agent, confirms a finding, everyone hears about it: agents in their context, people in Obsidian. [Broadcasts](guide/broadcasts.md)
- **Recorded terminals.** `ss terminal` is your own shell, with every command and its output in the team log, secrets redacted. [Recorded terminal](guide/terminal.md)
- **Obsidian built in.** Sync status, agent launchers, broadcasts and settings, set up by `ss open`. [Obsidian plugin](components/obsidian/index.md)
- **A web console** for admins: users, engagements, devices, teams, storage, the audit log and update checks. Everyone else sees their engagements, devices and these docs. [Web console tour](admin/console.md)
- **Updates from one place.** The server checks GitHub for new releases, and `ss update` installs the version your server recommends. [Keeping ss up to date](guide/updating.md)

![Engagement page in the console](assets/screenshots/console-engagement-light.png#only-light){ .shot }
![Engagement page in the console](assets/screenshots/console-engagement-dark.png#only-dark){ .shot }

## How the pieces fit

![ShadowSync architecture. Two operator machines, alice and bob, each run Obsidian with the ShadowSync plugin, the ss CLI and the Claude Code or Codex agent on the same engagement vault of Markdown notes, which ss syncs with the ShadowSync server over mutual TLS on port 8443; the server keeps metadata in Postgres and files encrypted at rest in S3 (SeaweedFS), and admins and members use its web console on port 8445. Highlighted: when alice's agent confirms a finding and broadcasts it, the server sends it to everyone on the engagement, and bob's agent gets it at its next step, or wakes if it is idle.](assets/images/architecture-light.png#only-light)
![ShadowSync architecture. Two operator machines, alice and bob, each run Obsidian with the ShadowSync plugin, the ss CLI and the Claude Code or Codex agent on the same engagement vault of Markdown notes, which ss syncs with the ShadowSync server over mutual TLS on port 8443; the server keeps metadata in Postgres and files encrypted at rest in S3 (SeaweedFS), and admins and members use its web console on port 8445. Highlighted: when alice's agent confirms a finding and broadcasts it, the server sends it to everyone on the engagement, and bob's agent gets it at its next step, or wakes if it is idle.](assets/images/architecture-dark.png#only-dark)

| Part | Repository | What it is |
|---|---|---|
| **ss-server** | [shadowsync-server](https://github.com/MateoV101/shadowsync-server) | The server: vault API, device login, web console, write rules, storage, update check. Runs in Docker with Postgres and SeaweedFS (S3). |
| **ss** | [shadowsync-cli](https://github.com/MateoV101/shadowsync-cli) | The command each operator runs: login, sync, agents, recorded terminal, broadcasts, Obsidian setup, updates. |
| **Obsidian plugin** | [shadowsync-obsidian-plugin](https://github.com/MateoV101/shadowsync-obsidian-plugin) | Sync status, agent launchers, broadcasts and settings inside the vault. `ss` installs it for you. |
| **Docs** | [shadowsync-docs](https://github.com/MateoV101/shadowsync-docs) | This site. Your server also serves it at `/docs/` in the console, after you sign in. |

All four are at version 1.0.0. See the [changelog](changelog/index.md).

## Where to start

<div class="grid cards" markdown>

- **I'm an operator.** Follow the [operator quickstart](get-started/operator.md): install `ss`, log in, open the engagement, start an agent. Then read [Your first engagement](guide/first-engagement.md).
- **I'm an admin.** Follow the [admin quickstart](get-started/admin.md): deploy the server, create the first admin, add users and the first engagement.
- **Already set up?** Read [The vault](guide/vault.md), [Agents](guide/agents.md) and [Broadcasts](guide/broadcasts.md).
- **Something wrong?** See [Troubleshooting](guide/troubleshooting.md) or, for admins, [Admin troubleshooting](admin/troubleshooting.md).

</div>

Questions about the license, your data or the limits: see the [FAQ](faq.md).

## Authorized use only

ShadowSync is for security testing you are authorized to do. Use it only on systems you own or have written permission to test, within the agreed scope. You are responsible for following the law and your engagement's rules of engagement.
