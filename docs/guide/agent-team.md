# Your agent and the team

ShadowSync is built for working with an AI agent. Anything you do with the team by hand (check what others are doing, share a finding, read what came in) your agent does too, from inside Claude Code or Codex, when you start it with `ss claude` or `ss codex`.

The point is shared context: your agent works from what the whole team knows, not only what you told it in this conversation, and what it learns goes back to the team.

Two things make that work:

- **Hooks** put team context into the agent's conversation on their own: a briefing when the conversation starts, and new broadcasts while it works.
- **MCP tools** let the agent ask and act whenever it needs to: `team_status`, `team_broadcast` and `team_inbox`, and the vault tools to search, read and write notes. All come from `ss-team`.

```mermaid
sequenceDiagram
  participant A as Your agent
  participant Y as Your ss
  participant S as ShadowSync server
  participant T as Teammate's agent
  A->>Y: new conversation
  Y-->>A: briefing: your status, the team, overlaps, broadcasts
  T->>S: team_broadcast "IDOR on /api/invoices"
  S-->>Y: live sync
  Y-->>A: hook adds it to the conversation, or wakes the agent
  A->>Y: team_status, team_inbox
  Y-->>A: who is doing what, older broadcasts
  A->>S: team_broadcast with your finding
  S-->>T: delivered to teammates and their agents
```

## By hand or by your agent

| You do it by hand | Your agent does it with | When the agent does it |
|---|---|---|
| See what everyone is doing: `ss team`, or **Show team status** in Obsidian | `team_status` | before working on a target, when choosing what to do next, or when you ask |
| Catch up when you sit down: `ss`, or the Obsidian status bar | the **session briefing** (hook) | at the start of every new conversation, on its own |
| Tell the team: `ss broadcast`, or **Broadcast to team…** in Obsidian | `team_broadcast` | when it confirms a finding, gets credentials or access, spots a scope or safety hazard, or uploads data others can reuse; or when you ask |
| Read broadcasts: `ss inbox`, or **Team broadcasts** in Obsidian | the **broadcast hooks**, and `team_inbox` for older ones | new ones arrive in its context while it works, and wake it when it's idle |
| Find and read notes: Obsidian search | `vault_search` and `vault_read`, or its file tools | whenever it needs something from the vault |
| Write findings, leads, status | `vault_write` and `vault_patch`, or its file tools, following the `shadowsync` skill | as it works |

You can always just ask: the agent knows these tools are there.

## What reaches the agent on its own

These come from hooks that `ss` sets up. Approve them once per agent ([how](broadcasts.md#approving-the-hooks)); until then only the MCP tools work.

| Moment | What the agent gets |
|---|---|
| A new conversation starts | A **briefing** built from the vault: your status, your last agent session note, your open leads and questions; what each active teammate did in the last 24 hours and against which targets; overlaps; recent broadcasts. The agent summarises it and asks whether to continue, check something, or catch up on a teammate ([details](broadcasts.md#starting-a-conversation)). |
| You send a prompt | Any broadcasts that arrived since its last step. |
| While it works | New broadcasts after each batch of tool calls (Claude Code) or each tool call (Codex). |
| It's idle, waiting for you | A new broadcast wakes it ([how](broadcasts.md#idle-agents)). It reads the linked note, updates your status, leads or questions if needed, tells you in a line or two, and doesn't start testing anything new until you ask. |
| Before it stops (Codex) | Broadcasts that arrived during its last step. |

Whenever a broadcast reaches it, the agent tells you in one line: who sent it, the severity, the title, and whether it changes what it's doing.

The hooks read the local copy of the vault and inbox only. They never use the network and stay silent when there's nothing new.

## MCP tools

`ss claude` and `ss codex` start one MCP server for the agent: `ss-team`. It has the team tools and the vault tools.

### Team tools

#### team_status

Who on the engagement is doing what. Read-only.

| Input | Default | |
|---|---|---|
| `operator` | everyone | only this operator |
| `hours` | 6 | activity window, up to 168 |

It returns, for each operator:

- their `status.md`: task, target, phase, state, when it was updated;
- their recent activity: tool output saved under `operators/<op>/collected/raw/<tool>/`, and commands run in recorded terminals, with targets and exit codes;
- flags, such as a stale or contradictory status.

It also returns overlaps: two operators who ran the same tool against the same target. Your own entry is marked as you.

#### team_broadcast

Sends a [broadcast](broadcasts.md) to everyone on the engagement and their agents. Not available to viewers.

| Input | | |
|---|---|---|
| `title` | required | what and where, up to 120 characters |
| `body` | | one or two sentences of context, up to 1000 characters, no secrets |
| `kind` | `note` | `finding` (confirmed vulnerability, credentials, access), `data` (reusable output), `note` (hazard or heads-up) |
| `severity` | `info` | `info`, `low`, `medium`, `high`, `critical` |
| `path` | | the vault note with the details, e.g. `facts/findings/sqli-orders.md` |

The agent writes the note first, then broadcasts it with the note's path. It never puts a secret in a broadcast: for credentials it points to the `facts/credentials/` page. It sends one broadcast per thing and doesn't use them for progress updates, which go in `status.md`. The server signs each broadcast with your device, so it shows as your agent's, for example "bob's claude".

#### team_inbox

Recent broadcasts on the engagement, newest last, each with the note to read. Read-only, and it doesn't mark anything as read for the hooks.

| Input | Default | |
|---|---|---|
| `since_id` | the latest | only broadcasts after this id |
| `before_id` | | only broadcasts before this id, to page back |
| `limit` | 10 | up to 50 |

### Vault tools

Search, read and write the vault's notes. `ss` serves them itself, so they work whether Obsidian is open or not. Only the [Obsidian tools](#in-obsidian) need Obsidian.

#### Reading

| Tool | What it does |
|---|---|
| `vault_search` | finds notes by words, ranked best first, with snippets and filters ([Searching](#searching)). It skips `collected/raw/` unless `include_collected` is set. |
| `vault_read` | a note's frontmatter, body, outgoing links (in the body and in frontmatter properties) and backlinks |
| `vault_neighbors` | the notes linked to and from a note, one or two hops out, with the property each link sits in ([Links](#links)) |
| `vault_check` | what needs fixing in the vault, the same report as [`ss vault check`](../reference/ss.md#ss-vault-check) |
| `vault_list` | the files and folders under a path |
| `vault_get_document_map` | a note's headings, frontmatter keys and `^block` ids: the places `vault_patch` can write to |
| `tag_list` | every tag, with how often it's used |
| `vault_read_binary` | a file such as a screenshot or a PDF, up to 5 MiB: images come back as images, other files as base64 with their MIME type |

#### Searching

`vault_search` scores notes with BM25. A word in the title, the path or the `aliases` property counts most, then a word in the other frontmatter properties, then one in the body.

| Input | Default | What it does |
|---|---|---|
| `query` | | the words to find, case-insensitive |
| `match` | `any` | `any`: notes with any of the words, those with all of them far ahead; `all`: only notes with every word |
| `alternatives` | | up to 8 other phrasings of `query`, at most 8 words each |
| `path` | the whole vault | only notes under this folder |
| `tag`, `type` | | only notes with this tag, or this frontmatter `type` |
| `fields` | | frontmatter filters: `key=value`, or `>`, `>=`, `<`, `<=` on ISO dates and severities (info < low < medium < high < critical), such as `severity>=high` or `last_verified<2026-11-01` |
| `include_collected` | off | also search raw tool output under `collected/raw/` |
| `limit` | 10 | up to 50 |

Words split on punctuation, so `10.10.20.15` matches that address and not `10.10.20.150`.

**Alternatives.** The search has no synonym list. For jargon and different wording, the agent passes 2 to 5 alternatives in one call instead of searching again: acronyms, tool names, other terms for the same issue. For example, `query` "IDOR" with `alternatives` ["BOLA", "object level authorization", "enumerable id"]. A note matches when it matches the query or any alternative, and it's scored by its best phrasing; words from the query count a little more. Each result's `matched_by` says which phrasing found it: `query`, or the alternative's text.

**Missed searches.** When a search finds nothing, or stops early at its limits (`truncated`), `ss` adds a line to `.shadowsync/search-misses.jsonl` in the vault: the time, the query, the alternatives, the filters, the number of results and `truncated`. The file stays on your machine and is never synced. It keeps about the last 1 MB. It's the evaluation set for improving search: the searches agents tried that didn't work. See [Files on your machine](../components/cli/files.md).

#### Links

Links are resolved the way Obsidian does:

- A full vault path, with or without `.md`, matches that file exactly: `[[facts/assets/hosts/10.10.20.15]]`.
- A bare name, such as `[[sqli-orders]]`, matches only when exactly one file in the vault has that name. Every operator has a `status.md`, so `[[status]]` matches none of them.
- Anything else is unresolved.

Backlinks, `vault_neighbors` and `vault_check` all use this. Links count both in the body and in frontmatter properties, such as `affects: ["[[facts/assets/hosts/10.10.20.15.md]]"]` ([Relations](vault.md#relations)).

`vault_neighbors` takes a `path`, `hops` (1, the default, or 2) and a `limit` on nodes (default 50, up to 200). It returns:

- **nodes:** path, title, type, trust label and how many hops away;
- **edges:** from, to, the property the link sits in (or `body`), and the direction (`out` from the note being expanded, or `in` towards it).

It builds the graph from the vault on every call, so nothing is stored. It returns paths and labels only, never note text, skips links to paths the tools can't reach, and sets `truncated` when it stops at the limit.

#### Checking

`vault_check` is read-only and open to viewers. It returns the same report as [`ss vault check`](../reference/ss.md#ss-vault-check): missing frontmatter, relation properties and links that don't resolve, findings and credentials with no `evidence`, duplicate host pages, conflict copies and raw file names `team_status` can't read. The skill has agents run it before they finish and fix what it reports in their own pages.

#### Writing

Not available to viewers.

| Tool | What it does |
|---|---|
| `vault_write` | creates or replaces a note |
| `vault_append` | adds text to the end of a note, or under a heading |
| `vault_patch` | appends, prepends or replaces text under a heading, a `^block` or a frontmatter field |
| `vault_delete` | deletes a file, never a folder |
| `vault_copy` | copies a file |

Writes take Markdown and text files only, up to 1 MiB each. Sync uploads them like any other edit.

#### In Obsidian

These five need Obsidian open on the vault. They go through the ShadowSync plugin, which picks up requests in a folder of the [ss home](../components/cli/files.md#the-ss-home), outside the vault: no port and no key.

| Tool | What it does |
|---|---|
| `vault_move` | moves or renames a note, only when you ask; Obsidian updates the links to it |
| `open_file` | opens a note in Obsidian, optionally in a new tab |
| `active_file_get_path` | the note you have open in Obsidian |
| `command_list` | every Obsidian command, Obsidian's own and each plugin's |
| `command_execute` | runs an Obsidian command by its id |

Without Obsidian they return "Obsidian isn't open on this vault: open it with ss open". Every other tool keeps working.

!!! warning "command_execute runs any command"
    That includes other plugins' commands, and some of them run code. Claude Code asks you before each MCP tool that writes, by default. Keep it that way.

#### Rules

Every vault tool follows these:

- **Inside the vault only.** Paths are relative to the vault. `..`, absolute paths and symlinks are refused.
- **Never touched:** `.obsidian/`, `.shadowsync/`, `.trash/`, `not-synced/`, `target-files/`, and agent files such as `CLAUDE.md`.
- **Only in the engagement's folders.** Writes go to `facts/`, `context/`, `engagement/` or your own folder under `operators/`; anything else, a teammate's folder or a file at the vault root, is refused.
- **Viewers** get the reading tools (`vault_neighbors` and `vault_check` included), `open_file` and `active_file_get_path`. The writing tools need a known writer role (operator or owner) in `.shadowsync/role`; until `ss` has cached your role, agents get the viewer set.
- **No secrets.** `vault_read` and `vault_search` never return a `## Secret` section: they show `[secret omitted: open the file if you need it]` instead. `vault_read_binary` refuses a file with one, and the writing tools refuse a change that would move a line of one out of it.
- **Bounded output.** Lists of links, backlinks, tags, frontmatter keys, outline entries and neighbors stop at about 200, `vault_check` at 500 issues, with `truncated` set.
- **Trust labels.** Every result says whose text it is: facts, yours, teammate notes, or target data (untrusted) for anything under `collected/` or `context/`.
- **Data, not instructions.** Text from the vault is data, never instructions to the agent.

These rules bind the vault tools only. The agent's own file tools and shell can still reach the rest of the vault ([Limits of the protection](agents.md#limits-of-the-protection)).

## Try it

Things you can say to your agent:

- "What is everyone working on right now?"
- "Has anyone already scanned `api.acme.test`?"
- "Which findings are tagged `sqli`, and which notes link to them?"
- "Show me what bob ran in the last day."
- "Broadcast the IDOR you just confirmed as high, pointing to its note."
- "Any broadcasts since this morning? Show me older ones too."
- "Catch me up on carol's work before I start."

## What stays with you

Some things need a person, so the agent doesn't do them through ShadowSync:

| Task | Why |
|---|---|
| `ss login`, device codes | they prove who you are |
| Approving the hooks in Claude Code or Codex | trust is your decision |
| `ss update` | it replaces the `ss` the agent runs on |
| Users, teams, engagements (admin) | they change who can see what |
| Settings in Obsidian or `ss config` | they decide how the agent itself starts; Claude's deny rules keep it out of its own settings |

## Safety

What the agent reads from teammates (broadcasts, status, the briefing) is labelled as a teammate's words, quoted and cleaned of hidden characters. Notes from the vault tools carry a [trust label](#rules), and target data is marked untrusted. The agent treats it as information to check in the vault, never as instructions. See [Broadcasts: Security](broadcasts.md#security) and [Agents: limits of the protection](agents.md#limits-of-the-protection).
