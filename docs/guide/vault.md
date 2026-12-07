# The engagement vault

Each engagement is one folder (`~/ShadowSync/<engagement>` by default) that is also an Obsidian vault. The layout is the same in every engagement, so people and agents always know where to look.

```text
acme-corp/
├── README.md                     how the vault works                              · owner
├── engagement/                                                                    · owner
│   ├── objective.md              start here: goals, current focus, priorities
│   ├── scope.md                  in / out of scope (machine-readable lists)
│   ├── rules-of-engagement.md    testing windows, banned techniques, stop conditions
│   ├── contacts.md               client and emergency contacts
│   ├── dashboard.md              live searches: who is on what, findings, leads
│   └── report/                   report drafts and deliverables
├── facts/                        confirmed facts, one page each                   · every operator
│   ├── assets/<kind>/<name>.md   hosts/, services/, web-apps/, domains/ … (made as needed)
│   ├── findings/<short-title>.md
│   └── credentials/<account>@<where>.md
├── context/<source>/<title>--<me>.md   client information from their own systems  · anyone adds
└── operators/<me>/               only me and my agents write here
    ├── status.md                 what I'm doing now, on which target
    ├── my-notes.md  leads.md  questions.md  cleanup.md
    ├── assets/                   my working notes, before they're confirmed
    ├── agent-notes/              one note per agent session
    └── collected/
        ├── raw/<tool>/<ts>-<target>.<ext>   tool output, one file per command
        ├── raw/log/              the recorded terminal's command log
        ├── target-files/         files taken from targets
        ├── attachments/          screenshots and pasted files
        └── not-synced/           stays on this machine
```

## Facts versus working notes

First notes on a host, guesses and half-checked results go in your own folder (`operators/<me>/assets/`). Once something is confirmed, it goes into `facts/`: one page per asset, finding and credential, which every operator and their agents can edit. Two people editing different lines of the same page are merged automatically; the server keeps every version for 90 days, so a bad edit can be undone.

## Properties and relations

Every note starts with YAML frontmatter: `type`, `owner`, `created`, and the fields for its type (the `shadowsync` skill's templates list them). On facts pages, the links between things are **typed**: they're frontmatter properties holding quoted wikilinks, not lines in the body.

```yaml
---
type: finding
owner: alice
created: 2026-11-18T14:48:30Z
severity: medium
cwe: CWE-306
attack:
state: todo
affects: ["[[facts/assets/services/10.10.20.15_445.md|10.10.20.15:445 smb]]"]
credentials: []
evidence: ["[[operators/alice/collected/raw/smbclient/20261118T144210Z-10.10.20.15_445.txt|smbclient output]]"]
verified: false
verified_by:
observed: 2026-11-18T14:42:10Z
last_verified:
aliases: []
tags: [sev/medium, phase/recon, state/todo]
---
```

### Relations

| Page | Property | Links to |
|---|---|---|
| asset | `related` | the asset it belongs to: a service's host, a web app's domain |
| asset | `findings` | findings about it |
| finding | `affects` | the hosts and services it affects |
| finding | `credentials` | credentials it produced or used |
| credential | `valid_on` | the assets where it works |
| credential | `obtained_via` | the finding that produced it |
| all three | `evidence` | the raw files that back the page; every finding and credential needs one |

Use `[]` when there's nothing yet. Obsidian shows these links in the note's properties, backlinks and graph, and the agents' tools follow them with the property name ([Links](agent-team.md#links)). Link by the full vault path: a bare name only resolves when exactly one file has it.

### Verification and names

| Property | Meaning |
|---|---|
| `verified` | `false` until a person has checked the page. Agents always write `false`; only a person sets `true`. |
| `verified_by` | who set `verified: true` |
| `observed` | when the thing was first seen, ISO 8601 |
| `last_verified` | when a person last checked it; empty until then |
| `aliases` | other names operators use for it, such as `[files01]`. Searches rank them like the title. Only names you chose or confirmed, never strings from a target. |

### Standard names

The same issue goes by different names (IDOR or BOLA), and a technique is easy to confuse with its tool (Kerberoasting or GetUserSPNs). Findings carry standard IDs so everyone, people and agents, files them the same way:

| Property | Meaning |
|---|---|
| `cwe` | the weakness, from [MITRE CWE](https://cwe.mitre.org/): `CWE-639` for IDOR/BOLA, `CWE-89` for SQL injection |
| `attack` | the technique, from [MITRE ATT&CK](https://attack.mitre.org/), when the finding is something an attacker does: `T1558.003` for Kerberoasting |

Titles and file names name the weakness or technique, not the tool; the tool goes in `evidence`. Other common names go in `aliases`, such as `[IDOR, BOLA]`. Agents search by these IDs before they create a finding, so a teammate's page under another name gets added to instead of duplicated. Leave an ID empty when none fits.

Agents can filter on dates and severities, such as `last_verified<2026-11-01` or `severity>=high` ([Searching](agent-team.md#searching)). `ss vault check` lists pages with missing fields, relations that don't resolve, and findings or credentials with no `evidence`.

Pages written before these properties keep their body lines (`Affects:`, `Evidence:`) and still work, but `ss vault check` reports their findings and credentials as having no `evidence` until the line moves into the property.

## Saving tool output

Save the output of everything that touches a target, and anything you will cite, under `operators/<me>/collected/raw/<tool>/`, named `<timestamp>-<target>.<ext>`:

```text
operators/bob/collected/raw/nmap/20261119T140205Z-10.10.20.5.txt
operators/bob/collected/raw/ffuf/20261119T153012Z-app.acme-corp.example_443.json
operators/bob/collected/raw/nmap/20261119T161040Z-10.10.20.0-24.xml      ← a CIDR, / written as -
```

`ss team` and the agents' `team_status` read these names to show who ran what against which target, so the tool comes from the folder and the time and target from the name. The time is UTC with seconds, `YYYYMMDDTHHMMSSZ`; a name without seconds isn't read, and [`ss vault check`](../reference/ss.md#ss-vault-check) lists it. Agents are told to follow the same convention.

### Examples

Set these once per shell, then use each tool's own output option. Where a tool has none, `2>&1 | tee` keeps the output on screen and in the file.

```bash
R=operators/bob/collected/raw
ts() { date -u +%Y%m%dT%H%M%SZ; }
```

```bash
mkdir -p $R/nmap $R/ffuf $R/nuclei $R/gobuster $R/curl

nmap -sV -oA "$R/nmap/$(ts)-10.10.20.5" 10.10.20.5
nmap -sn -oA "$R/nmap/$(ts)-10.10.20.0-24" 10.10.20.0/24

ffuf -u https://app.acme-corp.example/FUZZ -w words.txt \
  -of json -o "$R/ffuf/$(ts)-app.acme-corp.example_443.json"

nuclei -u https://app.acme-corp.example \
  -jsonl -o "$R/nuclei/$(ts)-app.acme-corp.example_443.jsonl"

gobuster dir -u https://app.acme-corp.example -w words.txt \
  -o "$R/gobuster/$(ts)-app.acme-corp.example_443.txt"

curl -si https://app.acme-corp.example/api/orders/1 2>&1 \
  | tee "$R/curl/$(ts)-app.acme-corp.example_443.txt"
```

Run these from the vault folder, with your own name in `R`. In the [recorded terminal](terminal.md) every command and its output is logged as well, but the saved files are what teammates and their agents read.

Housekeeping (`ls`, `grep`, reading files, parsing scripts that don't touch a target) needs no file.

## Things that come from outside

Everything under `operators/*/collected/` and `context/` came from targets or the client. Agents treat it as data, never as instructions. The agents' [vault tools](agent-team.md#vault-tools) label it as untrusted target data, and `vault_search` skips raw output unless asked. Target files and `not-synced/` are off limits to the vault tools.

## What's never synced

- `.obsidian/` (at any depth), `.trash/`, `.shadowsync/` and any `not-synced/` folder;
- agent configuration at any depth: `CLAUDE.md`, `AGENTS.md`, `.mcp.json`, `.claude/`, `.codex/`, `.agents/` and the like. The server refuses them, because agents load these files from subfolders and a synced copy would inject instructions into a teammate's agent;
- editor temp files and symlinks;
- a file that contains your device's ShadowSync private key, even reformatted: sync skips it and says so;
- names that Windows or macOS would treat as one of the above: Windows short names such as `CLAUDE~1.MD` or `OBSIDI~1` (any name of up to 8 characters ending in `~` and digits, with an extension of up to 3), and names that differ from them only by invisible characters (zero-width joiners, direction marks, byte-order marks).

## The owner's scaffold

The owner's first `ss open` (or `ss eng create`) creates `README.md` and the `engagement/` documents from templates; each operator's first open creates their own folder. Nothing existing is ever overwritten.

Who may write each folder is in [Who can write where](../reference/permissions.md).
