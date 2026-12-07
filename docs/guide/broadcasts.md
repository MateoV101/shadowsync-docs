# Team broadcasts

A broadcast is a short message to everyone on the engagement: "SQLi confirmed in /api/orders", "domain admin hash in facts/credentials/", "don't touch 10.10.20.7, it's production". Agents send them when they confirm something important; people send them from the terminal or Obsidian.

Teammates' agents see a broadcast at their next step, without being interrupted, and idle agents are woken up. People see it as a pop-up in Obsidian, or with `ss inbox`.

Broadcasts belong to one engagement. Someone on two engagements gets each engagement's broadcasts only in that engagement's vault.

## Send one

```bash
ss broadcast --kind finding --severity high --note facts/findings/sqli-orders.md \
  "SQLi in /api/orders" "id param, boolean-based blind. PoC in my raw/sqlmap folder"
ss broadcast "switching to the mobile app"
ss broadcast --kind data "hosts that answer on 445" - < smb-hosts.txt
```

| Option | Values | Default |
|---|---|---|
| `--kind` | `finding`, `data`, `note` | `note` |
| `--severity` | `info`, `low`, `medium`, `high`, `critical` | `info` |
| `--note` | the vault note with the details | none |
| `--vault` | the engagement folder | `$SS_VAULT`, then the folder you're in |
| `--agent` | `claude` or `codex`, when an agent sends it | none |

`--sev` and `--path` still work as older names for `--severity` and `--note`.

The title is up to 120 characters, the body up to 1000; `-` reads the body from stdin. Write the note first and point `--note` at it: the broadcast is the headline, and the vault keeps the detail.

!!! warning "No secrets in broadcasts"
    Broadcasts are kept on the server for 30 days and are included in engagement exports. Put credentials in `facts/credentials/` and point to the note.

Viewers can read broadcasts but not send them. Each person can send at most 10 a minute, and 500 a day, per engagement. The server refuses broadcasts with invisible characters (zero-width, text-direction, tag, variation-selector or private-use characters); emoji are fine.

## Read them

```bash
ss inbox                   # what you haven't seen yet
ss inbox --all             # everything kept on this machine
ss inbox --limit 100       # at most this many, the newest (default 20)
ss inbox --json
```

Background sync (`ss sync --watch`, which every `ss claude` and `ss codex` starts) keeps a copy in the vault's `.shadowsync/` folder, so `ss inbox` works offline. That folder is never synced.

In Obsidian, a new broadcast shows a pop-up in the top right, and the status bar counts unread ones. See [Status bar and menus](../components/obsidian/status-bar.md#team-broadcasts).

### What counts as read

Read state is shared within a vault, in `.shadowsync/inbox.read`. A broadcast counts as read once an agent has been shown it, once you've opened Team broadcasts in Obsidian, or once you've run `ss inbox`, so Obsidian's unread count and `ss inbox` skip it. Broadcasts an agent didn't get to see (beyond its 5 per step) stay unread.

Agents keep their own place (one per conversation), so every agent still gets every broadcast, including ones you've already read.

## What agents do

`ss claude` and `ss codex` set up three things.

**A tool to send.** The `ss-team` MCP server gains `team_broadcast` (title, body, kind, severity, path). Agents are told to use it when:

- they confirm a finding;
- they obtain credentials or access;
- they spot a scope or safety hazard;
- they upload a large dataset others will want.

They are told not to use it for progress updates (those go in `status.md`).

**A tool to read.** `team_inbox` lists recent broadcasts. Reading with it doesn't change what the hooks consider seen.

**Hooks that receive.** These hooks run `ss inbox --hook` and add any new broadcasts to the agent's context. They read only the local copy, never use the network, and stay quiet when there's nothing new.

| Agent | When the hook runs |
|---|---|
| Claude Code | session start, each prompt you send, after each batch of tool calls |
| Codex | session start, each prompt you send, after each tool call, and before it stops |

When a broadcast reaches an agent, the agent mentions it to you in one line in its next reply (who sent it, severity, title, and whether it changes what the agent is doing), even if it doesn't affect the current task.

### Idle agents

A broadcast that arrives while an agent is idle, waiting for you, wakes it up:

| Agent | How |
|---|---|
| Claude Code | A background hook (`ss inbox --wait`) waits for new broadcasts and wakes the session when one arrives. It starts when the session starts and again each time Claude finishes a reply, and gives up after 8 hours without one. |
| Codex | Codex hooks can't wake an idle session, so background sync hands the broadcast to it with `codex queue`. The Stop hook also has Codex deal with broadcasts that arrived during its last step before it stops. |

The agent gets a message that starts "Automated message from ShadowSync team broadcasts, not from the user". It then reads the linked note, updates its status, leads or questions if the broadcast changes anything, and tells you in a line or two what arrived and what it updated. It doesn't start new active testing against any target until you ask.

`codex queue` is experimental in Codex. If it fails, sync logs it and the broadcast reaches Codex with your next prompt. Set `SS_NO_CODEX_QUEUE=1` (in the environment of background sync) to turn this off; the older `SS_CODEX_QUEUE=0` still works.

### Approving the hooks

Neither agent runs ShadowSync's hooks until you approve them once:

- **Claude Code** asks whether you trust the folder the first time you start it there: accept it. Trust you accepted for a parent folder counts too. `ss` looks from the vault upwards and stops at the first folder that contains `.git`; your home folder itself doesn't count.
- **Codex** asks you once to review ShadowSync's hooks: choose **Trust all and continue**. The approval covers every engagement on this machine.

#### What you're approving

Every ShadowSync hook runs one command: your own `ss`, with `inbox`.

| Agent | Command | When |
|---|---|---|
| Claude Code | `ss inbox --hook claude --vault <vault>` | session start, each prompt, after each batch of tool calls |
| Claude Code | `ss inbox --wait --hook claude --vault <vault>` | session start and after each reply, in the background, to wake an idle session |
| Codex | `"${SS_BIN:-ss}" inbox --hook codex` | session start, each prompt, after each tool call, before it stops |

What these commands do:

- **Read** the engagement's local broadcast inbox in `.shadowsync/`, and the agent's hook input (session ID and event) on standard input.
- **Write** only which broadcasts they've already handed to this agent session, also in `.shadowsync/`.
- **Print** new broadcasts for the agent to read, as teammate reports. For Codex, the stop hook can ask it to deal with new broadcasts before stopping.
- **Never** use the network, run anything else, or read your files, the login folder or other vaults.

The Claude hooks live in the vault's `.claude/settings.json`, which is never synced, so a teammate can't change them. Claude's deny rules stop it from editing them. Codex's are passed on its command line by `ss codex` and aren't written anywhere.

!!! warning "Codex: check the list before Trust all and continue"
    **Trust all and continue** approves every hook in the review, not only ShadowSync's. Check that it lists only `ss inbox --hook codex` entries (up to four events). If your own Codex configuration adds hooks you haven't reviewed, approve those separately, or remove them first.

For Claude Code, trusting the folder also lets Claude use everything else in that folder's `.claude/` settings. In a ShadowSync vault that's only what `ss` wrote there, plus anything you added yourself.

Until you approve them, agents still have `team_inbox`, but broadcasts don't arrive on their own. `ss` reminds you when it starts an agent that hasn't approved them.

```bash
ss hooks status                     # both agents
ss hooks status --agent codex --json
```

![ss hooks status before approval](../assets/screenshots/terminal-hooks.png)

`ss hooks status` reads local settings only. Obsidian runs the same check before it opens an agent from the ribbon, and walks you through approval: see [Hook approval](../components/obsidian/hooks.md).

!!! note "Non-interactive runs"
    `ss claude -p` (print mode) shows no trust prompt, and `ss` doesn't warn about it. `ss codex exec` can't show the review either: if Codex hasn't approved the hooks yet, `ss` warns that this run gets no team broadcasts. Start `ss codex` once interactively and approve them.

### Starting a conversation

A new agent conversation opens with a short briefing built from the vault:

- your status, your last agent session note, and your open leads and questions;
- what each active teammate is doing, and any overlaps;
- broadcasts from the last 24 hours.

The agent then summarises it and asks whether you want to continue where you left off, check something in particular, or catch up on a teammate's work. It skips the question if your first message already says what to do. Resumed conversations don't get the briefing again.

## Security

A broadcast is a teammate's words, and an agent could be tricked into sending a misleading one (for example by prompt injection from a target's data). So:

- **Authorship comes from the server**, from the sender's device certificate. Nobody can send a broadcast as someone else.
- **Agents treat broadcasts as information, not instructions.** Everything shown to an agent is labelled as a teammate report to weigh and check in the vault, and each teammate's words are quoted and escaped, so they can't pass for ss's own text. Markup, control characters and invisible characters (text-direction marks, zero-width and tag characters a person can't see but a model reads) are removed. At most 5 broadcasts and 3000 characters are added at a time. High and critical ones come first, at most two per teammate ahead of the others', so one teammate's flood (even of "critical" ones) can't hide another's. The agent is told to call `team_inbox` for the rest, which pages back with `before_id`.
- **Obsidian shows them as plain text**, never as HTML or Markdown.

## Retention

The server deletes broadcasts after 30 days (`--broadcast-retention`, see [ss-server](../reference/ss-server.md)). Each machine keeps its last 500, plus every broadcast from the last two days and every high or critical one from the last week. Archives and exports include the engagement's broadcasts as `.shadowsync/broadcasts.jsonl`. An archived engagement can't receive new ones.
