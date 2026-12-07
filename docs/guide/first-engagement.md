# Your first engagement

A working day on `acme-corp`, from opening the vault to signing off. It assumes you've done the [operator quickstart](../get-started/operator.md). The short version is the [checklist](checklist.md).

## Morning: catch up

```bash
ss open acme-corp
```

Obsidian opens the vault and background sync starts. The status bar at the bottom right shows when it's **Up to date**; its number counts team broadcasts you haven't read.

Read, in this order:

1. `engagement/objective.md`: goals, current focus, priorities.
2. `engagement/scope.md`: what's in and out. The lists in its frontmatter are what `ss team` checks commands against.
3. `engagement/rules-of-engagement.md`: testing windows, banned techniques, stop conditions.

Then see what the team is doing:

```bash
ss team
ss inbox
```

`ss team` shows each operator's status, recent commands, targets and overlaps, and the last day's broadcasts. See [Team status and scope](team-and-scope.md).

## Set your status

Edit `operators/<you>/status.md` so others (and their agents) know what you're on:

```yaml
---
type: status
owner: bob
task: "internal network sweep"
target: "10.10.20.0/24"
phase: recon
state: doing
---
```

Your agents keep it current once they work for you.

## Work with an agent

```bash
cd ~/ShadowSync/acme-corp
ss claude
```

A new conversation opens with a briefing: your status, your last session note, open leads and questions, what teammates are doing, and the last day's broadcasts. The agent then asks whether to continue where you left off.

The agent saves tool output under `operators/<you>/collected/raw/<tool>/`, writes a note per session in `operators/<you>/agent-notes/`, and moves confirmed facts into `facts/`. See [Agents](agents.md) and [The vault](vault.md).

For your own commands, use a recorded terminal so the team sees what you ran:

```bash
ss terminal
```

## Confirm a finding

1. Write the finding as a page in `facts/findings/`, with evidence linked from your `collected/` folder.
2. Tell the team:

    ```bash
    ss broadcast --kind finding --severity high --note facts/findings/sqli-orders.md "SQLi in /api/orders"
    ```

    Or from Obsidian: **Broadcast to team…** in the command palette. An agent does this itself when it confirms something.

Teammates' agents read the broadcast at their next step, or are woken up if idle. People get a pop-up in Obsidian. See [Broadcasts](broadcasts.md).

## Two people, one page

Two operators editing different lines of the same `facts/` page is fine: the edits merge. If you both change the same line, the server's version wins and yours is kept next to it as `name.conflict-<device>-<time>.md`. Merge it by hand and delete the copy. See [Sync and conflicts](sync.md).

## End of day

- Update `status.md` (`state: done` or what's next) and your `leads.md` and `questions.md`.
- Close the agents. Background sync keeps running and uploads the last changes; check the status bar says **Up to date** before you shut the laptop.
- Anything that must not leave your machine goes in `operators/<you>/collected/not-synced/`.

Tomorrow, `ss claude` picks up from your session note and status.
