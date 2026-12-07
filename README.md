# ShadowSync docs

**Shared context for offensive security teams and their AI agents.**

Built for engagements with more than one operator: pentests, red team operations, adversary emulation.

On an engagement, the context an AI agent needs (scope, confirmed findings, what a teammate tried an hour ago) lives in people's heads, chat threads and terminals, so every agent starts blank. ShadowSync keeps the whole engagement in one Obsidian vault on your own server, and puts the team's status, confirmed facts and broadcasts into each operator's Claude Code or Codex session automatically. Your agents start where your team is, not from zero.

![The ss home screen](docs/assets/screenshots/terminal-home.png)

[Read the docs](https://mateov101.github.io/shadowsync-docs/) · [CLI (start here)](https://github.com/MateoV101/shadowsync-cli) · [Server](https://github.com/MateoV101/shadowsync-server) · [Obsidian plugin](https://github.com/MateoV101/shadowsync-obsidian-plugin) · [Security model](docs/reference/security.md) · [Known limits](docs/reference/security.md#known-limits)

This repository is the documentation site, built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/). It is published to GitHub Pages at <https://mateov101.github.io/shadowsync-docs/> on every push to `main`, and every ShadowSync server also serves it, built in, at `/docs/` in the web console, for anyone signed in.

## Where to start

| You are | Read |
|---|---|
| An operator | [Install ss](docs/get-started/install.md), then the [Operator quickstart](docs/get-started/operator.md) |
| An admin | The [Admin quickstart](docs/get-started/admin.md) and [Deploy the server](docs/admin/deploy.md) |
| Reviewing the security | The [Security model](docs/reference/security.md) and [What ShadowSync sends where](docs/reference/data.md) |
| Curious how agents use it | [Your agent and the team](docs/guide/agent-team.md): the hooks, the `ss-team` MCP server and its vault tools, and their rules |
| Keeping notes checkable | [The engagement vault](docs/guide/vault.md#properties-and-relations): typed relations, verification fields, and [`ss vault check`](docs/reference/ss.md#ss-vault-check) |

## Build and serve locally

Python 3.11 or newer with `venv`:

```bash
python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve                # live preview at http://127.0.0.1:8000
.venv/bin/mkdocs build --strict       # static site in site/; fails on broken links and anchors
```

`mkdocs build --strict` is the test: `mkdocs.yml` turns unknown links, broken anchors and pages missing from the navigation into warnings, and `--strict` fails on them. Keep it passing.

### Updating the copy inside the server

The server embeds a built copy of this site. After changing the docs, from `shadowsync-server` checked out next to this folder:

```bash
make sync-docs      # builds this site with --strict into internal/console/docsite
make check-docs     # fails if the docs changed after the last sync-docs
```

### Publishing

GitHub Pages, from `.github/workflows/pages.yml`, on every push to `main`. A Pages site is public: keep real hostnames, IPs, client names and secrets out of it.

## Layout

| Path | What |
|---|---|
| `mkdocs.yml` | site settings and the navigation (tabs: Home, Get started, User guide, Admin guide, Components, Reference, FAQ, Changelog) |
| `docs/get-started/` | install, quickstarts, requirements |
| `docs/guide/` | the user guide (operators) |
| `docs/admin/` | the admin guide |
| `docs/components/` | one section per component: `cli/`, `obsidian/`, `console/`, `server/` |
| `docs/reference/` | commands, settings, environment variables, permissions, security, glossary |
| `docs/changelog/` | release notes, one page per component |
| `docs/assets/screenshots/` | console screenshots (`-light` / `-dark`), terminal and Obsidian images |
| `docs/assets/javascripts/` | Mermaid, bundled so the site works offline and under the console's content security policy |
| `overrides/partials/source.html` | the GitHub link in the header, without Material's call to `api.github.com` (blocked by the console's CSP) |
| `hooks/strip_search_langs.py` | an MkDocs hook that removes the non-English search files from the built site; the site only searches in English |
| `scripts/` | `shoot.mjs` takes the console and terminal screenshots from a local demo server; `logo-dark.mjs` renders `logo-dark.png`. Both need Node 22 or newer and Chrome (set `CHROME` to its path if it isn't in `/Applications`) |
| `.github/workflows/pages.yml` | builds and publishes to GitHub Pages on push to `main` |

## Rules for pages

- Plain, direct language; short pages; tables where they help.
- Check every fact against the code before writing it.
- No real hostnames, IPs, client names or secrets in pages or screenshots: use `ss.example.com`, `acme-corp`, made-up users and RFC 5737 addresses.

## Screenshots

The console and terminal images come from a throwaway demo server with made-up data (acme-corp, alice, bob, carol), captured with a headless Chrome in light and dark mode. Pages show the matching one with `#only-light` / `#only-dark`.

With a demo server on 127.0.0.1:19443–19445 (its own Postgres schema, `--data <dir>/data`) and a work folder `<dir>`:

1. `python3 scripts/seed.py <dir>`: setup, admin, alice/bob/carol, two engagements, device codes (saved to `<dir>/creds.json`, mode 0600).
2. `ss login` each operator with a throwaway `HOME`/`SS_HOME`, `ss open acme-corp --no-launch`, add made-up notes, `ss sync`.
3. Capture `ss`, `ss team` … with `script -q <dir>/term/<name>.ansi ss <name>`, then `python3 scripts/ansi2html.py <in>.ansi <out>.html "<title>" "<real path>=>~/ShadowSync"`.
4. `node scripts/shoot.mjs <dir> docs/assets/screenshots` (add `terminal` to redo only the terminal images). It runs its own headless Chrome with a temporary profile.

## How the parts fit

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/images/architecture-dark.png">
  <img alt="ShadowSync architecture. Two operator machines, alice and bob, each run Obsidian with the ShadowSync plugin, the ss CLI and the Claude Code or Codex agent on the same engagement vault of Markdown notes, which ss syncs with the ShadowSync server over mutual TLS on port 8443; the server keeps metadata in Postgres and files encrypted at rest in S3 (SeaweedFS), and admins and members use its web console on port 8445. Highlighted: when alice's agent confirms a finding and broadcasts it, the server sends it to everyone on the engagement, and bob's agent gets it at its next step, or wakes if it is idle." src="docs/assets/images/architecture-light.png" width="880">
</picture>

## How it's built

The engineering, and where the docs explain it:

- **Device-code enrollment with a pinned CA, then mTLS client certificates that renew themselves.** [Security model: Identities](docs/reference/security.md#identities), [Devices and enrollment](docs/admin/devices.md)
- **Live sync with conflict handling:** an event stream, line-by-line merge of notes, conflict copies, server-side write rules. [Sync and conflicts](docs/guide/sync.md), [Who can write where](docs/reference/permissions.md)
- **Prompt-injection handling:** teammate text is quoted, cleaned and labelled as data, vault tool results carry a trust label, and agent configuration is never synced. [Broadcasts: Security](docs/guide/broadcasts.md#security), [Vault tools](docs/guide/agent-team.md#vault-tools), [Agents: limits of the protection](docs/guide/agents.md#limits-of-the-protection)
- **Release integrity:** an owner-pinned `ss update` that checks GitHub's `checksums.txt`, and build provenance attestations. [Security model: Updates](docs/reference/security.md#updates)

## Authorized use only

ShadowSync is for security testing you are authorized to do. Use it only on systems you own or have written permission to test, within the agreed scope. You are responsible for following the law and your engagement's rules of engagement.

## Status

Version 1.0.0. ShadowSync is a personal project, not a product for sale, and comes with no support commitment. Where to ask questions: [SUPPORT.md](SUPPORT.md). Report security issues as described in [SECURITY.md](SECURITY.md), not in public issues.

## Contributing

Issues are welcome: bug reports, questions and ideas. Pull requests from outside contributors aren't accepted; describe the change in an issue instead. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The documentation text and the code in `scripts/` and `hooks/` are © 2026 Mateo Valenzuela and licensed under [CC BY 4.0](LICENSE): reuse them with credit to Mateo Valenzuela. The ShadowSync software itself is source-available under FSL-1.1-ALv2 (see the code repositories). Third-party components of the built site are listed in [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES); the name and logo are covered by [TRADEMARKS.md](TRADEMARKS.md).
