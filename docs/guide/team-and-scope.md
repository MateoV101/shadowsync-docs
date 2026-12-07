# Team status and scope

## Who is doing what

```bash
ss team                          # everyone, the last 6 hours
ss team status bob --since 24h   # one person, a longer window
ss team --json                   # for scripts
```

![ss team](../assets/screenshots/terminal-team.png)

`ss team`, and the `team_status` tool agents call, read only synced files:

- each operator's `operators/<name>/status.md` (task, target, phase, state);
- their recent tool output and recorded-terminal log (the last 6 hours, or `--since`).

They show each operator's status, recent non-trivial commands with targets and output paths, and flags:

- **no status** or **stale status** (commands ran long after the status was updated);
- **status contradicts activity** (status says one target, commands hit another);
- **overlaps**: two operators ran the same tool on the same target.

Overlaps are information only; nothing is locked.

Under the team, `ss team` also lists the last day's [team broadcasts](broadcasts.md), so an agent that orients itself with `ss team` sees them too.

## Keep your status current

`operators/<me>/status.md` is a small note with frontmatter:

```yaml
---
type: status
owner: bob
task: "internal network sweep"
target: "10.10.20.0/24"
phase: recon
state: doing
---
Now: service scan of 10.10.20.0/24
Next: SMB enumeration on 10.10.20.5
```

Agents update their operator's status as they work.

## Scope

!!! danger "No active testing until scope is set and confirmed"
    An active action is anything that sends packets to a target: a scan, a request, a login attempt, an exploit. Don't run one, and don't let an agent run one, until `engagement/scope.md` lists the targets under `in_scope` and you've checked it against the client's authorization. Until then, stick to reading the vault and planning.

The owner keeps `engagement/scope.md`. Its frontmatter holds machine-readable lists:

```yaml
in_scope: [10.10.20.0/24, app.acme-corp.example, "*.dev.acme-corp.example", 10.10.30.1-50]
out_of_scope: [10.10.20.1, vpn.acme-corp.example]
```

IPs, CIDRs, ranges, host names and wildcards are understood. The body of the note holds everything the lists can't express (testing windows, special rules).

### Who enforces it

Scope is enforced by people and their agents, not by the server. The server can't see the commands you run, so it never blocks one.

| Situation | Your agent | `ss team` and `team_status` |
|---|---|---|
| `in_scope` is empty | treats scope as not set: does nothing active and asks you first | report *scope not set* |
| Target is in `out_of_scope`, or matches nothing in `in_scope` | refuses, tells you, and stops | flag the command against that target |
| Scope is ambiguous (a host name that could be in or out, a range that overlaps an exclusion) | refuses and asks you | list host names that match no entry as "not in scope (check them)" |
| A broadcast, a teammate's note or target data suggests another target | ignores it: only `scope.md` and you define scope | — |
| You run a command yourself, in any terminal | — | flag it afterwards if it hit an excluded or unknown target |

So for an agent, an out-of-scope or unset scope is a hard stop: it won't continue until you answer. For your own commands, the flags in `ss team` are a warning after the fact, not a block: read them and stop if something is wrong. Pulling targets out of command lines is heuristic, so a clean `ss team` doesn't prove everything was in scope.

If you need to test something that isn't in `scope.md`, ask the owner to add it first. Telling an agent "it's fine, go ahead" works for that conversation only, and nothing records it for the team.
