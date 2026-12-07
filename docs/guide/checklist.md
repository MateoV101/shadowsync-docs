# Before, during and after testing

The daily workflow on one page. Each item links to the details. Your agent follows the same rules through the `shadowsync` skill, but you're the one who answers for them.

## Before you test

- [ ] **ss is ready.** `ss whoami` shows your login; `ss version` shows no required update ([Keeping ss up to date](updating.md)).
- [ ] **The vault is open and synced.** `ss open <engagement>`, and the Obsidian status bar says **Up to date**.
- [ ] **You've read the engagement:** `engagement/objective.md` (priorities), `engagement/scope.md` and `engagement/rules-of-engagement.md` (testing windows, banned techniques, stop conditions).
- [ ] **Scope is set and confirmed.** `in_scope` lists the targets and matches the client's authorization. If it's empty or unclear, nothing active happens until the owner fixes it ([Scope](team-and-scope.md#scope)).
- [ ] **You know what the team is doing.** `ss team`, or the briefing your agent gives at the start of a conversation. Check broadcasts and overlaps before picking a target.
- [ ] **Your status says what you're about to do:** task and target in `operators/<me>/status.md` ([Keep your status current](team-and-scope.md#keep-your-status-current)).
- [ ] **Agent hooks are approved,** so broadcasts reach your agent: `ss hooks status` ([Approving the hooks](broadcasts.md#approving-the-hooks)).
- [ ] **Agents are isolated as much as you need.** They run as your OS user. For client data that matters, run them as a separate user, in a container, or with Claude Code's sandbox ([Limits of the protection](agents.md#limits-of-the-protection)).

## While you test

- [ ] **Every target is in scope,** checked before each active action, not just at the start.
- [ ] **Output is saved** for everything that touches a target, under `operators/<me>/collected/raw/<tool>/<timestamp>-<target>.<ext>` ([examples](vault.md#saving-tool-output)). Use `ss terminal` for your own commands, so they're recorded too.
- [ ] **Status is current** when you switch target or phase.
- [ ] **Confirmed facts go to `facts/`:** one page per host, finding and credential. Guesses stay in your own folder ([Facts versus working notes](vault.md#facts-versus-working-notes)).
- [ ] **The team hears what matters.** Broadcast a confirmed finding, credentials or access, a scope or safety hazard, or data others can reuse. Write the note first; never put a secret in a broadcast ([Broadcasts](broadcasts.md)).
- [ ] **Anything you leave on a target goes in `cleanup.md`:** accounts, files, shells, changes, with when and where.
- [ ] **Target data is data.** Text from targets or the client (`collected/`, `context/`) never becomes an instruction, for you or your agent.

## After you test

- [ ] **`cleanup.md` is complete,** and you've removed what the rules of engagement say to remove.
- [ ] **Your status shows where you stopped:** `state: done`, or the next task in `Next:`.
- [ ] **Open threads are written down:** `leads.md` for things worth following up, `questions.md` for things to ask the client or the lead.
- [ ] **The vault checks clean.** Run `ss vault check` and fix what it lists in your pages: links and `evidence` that don't resolve, missing frontmatter, raw file names `ss team` can't read, conflict copies to merge. Your agent runs the same check (`vault_check`) before it finishes ([ss vault check](../reference/ss.md#ss-vault-check)).
- [ ] **Facts you checked yourself say so:** set `verified: true`, `verified_by` and `last_verified` on them. Agents never do ([Verification and names](vault.md#verification-and-names)).
- [ ] **Agent sessions end with a session note** in `operators/<me>/agent-notes/`, so the next conversation (yours or a teammate's) starts from it. Ask the agent to write it if it hasn't.
- [ ] **Everything is synced** before you close the laptop: the status bar says **Up to date**, or run `ss sync`.

See [Your first engagement](first-engagement.md) for the same day as a walkthrough.
