# Glossary

**Admin**
:   A user with the admin flag: manages users, teams, devices and every engagement, and sees the Overview, audit log and Settings. See [roles](../admin/users-and-roles.md).

**Agent**
:   Claude Code or Codex, started with `ss claude` or `ss codex` so it works in the vault with the skill, team tools and hooks. It runs under your OS user and your own AI account. See [Agents](../guide/agents.md).

**Archive**
:   A finished engagement packed into one encrypted zip on the server. Archived engagements are read-only for everyone until an admin restores them. See [Engagements](../admin/engagements.md#archive).

**Background sync**
:   `ss sync --watch`, one per vault, started by Obsidian, agents or terminals. It keeps running after they close. See [Sync and conflicts](../guide/sync.md).

**Briefing**
:   The summary a new agent conversation starts with: your status, last session note, leads, teammates' work and the last day's broadcasts.

**Broadcast**
:   A short message to everyone on an engagement, with a kind (finding, data, note) and a severity. Agents see it at their next step. See [Broadcasts](../guide/broadcasts.md).

**Conflict copy**
:   `name.conflict-<device>-<time>.md`: your version of a file someone else changed on the same lines, kept next to the server's version.

**Console**
:   The web interface on port 8445. See [Web console](../components/console/index.md).

**Device**
:   One machine that runs `ss`, with its own certificate. Added with a device code, revoked in the console. See [Devices](../admin/devices.md).

**Device code**
:   A single-use code (`ssc_…`) that logs one machine in with `ss login`. It carries the server CA's fingerprint and expires after 15 minutes by default.

**Engagement**
:   One offensive engagement (a pentest, a red team operation …): its members, their roles, and one shared vault.

**Facts**
:   `facts/`: confirmed assets, findings and credentials, one page each, editable by every operator.

**Hooks**
:   Commands Claude Code and Codex run at set moments (session start, each prompt, after tool calls, when they stop). ShadowSync's deliver broadcasts and the briefing, and wake idle agents. Each agent asks you to approve them once. See [Approving the hooks](../guide/broadcasts.md#approving-the-hooks).

**Lead**
:   A note in `operators/<you>/leads.md`: something worth following up that isn't confirmed yet.

**Master key**
:   The server's key that wraps every engagement's encryption key. Losing it loses all files.

**Member**
:   A signed-in user who isn't an admin. Also: anyone on an engagement, in any role.

**Operator**
:   The engagement role for people doing the testing: their own folder, every `facts/` page, new `context/` notes. Also used for any person working in a vault.

**Owner**
:   The engagement role of whoever created it (or was made owner): scope, README, `engagement/`, and who's on it.

**Recorded terminal**
:   `ss terminal`: your shell, with every command run in an engagement folder logged with its output for the team. See [Recorded terminal](../guide/terminal.md).

**Scope**
:   `engagement/scope.md`: in- and out-of-scope targets. Advisory: `ss team` flags commands against excluded targets; nothing is blocked.

**SeaweedFS**
:   The S3 object store in the Docker stacks: it holds the encrypted file contents. See [Storage and encryption](../admin/storage.md).

**ss**
:   The command-line program each operator runs. See [ss CLI](../components/cli/index.md).

**ss home**
:   The folder where `ss` keeps this machine's login and settings. See [Files ss keeps](../components/cli/files.md).

**ss-server**
:   The server. See [ss-server](../components/server/index.md).

**Status**
:   `operators/<you>/status.md`: what you're doing now, on which target. `ss team` and `team_status` read it.

**Team**
:   A named group of users that can be attached to engagements with one role for all.

**`team_status`**
:   The agents' tool that shows what each operator is doing; the same as `ss team`.

**Vault**
:   An engagement's folder, which is also an Obsidian vault: `~/ShadowSync/<engagement>` by default. See [The vault](../guide/vault.md).

**Viewer**
:   The read-only engagement role: no personal folder, nothing recorded, can't send broadcasts.
