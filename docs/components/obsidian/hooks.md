# Hook approval

Claude Code and Codex run ShadowSync's hooks, which bring them [team broadcasts](../../guide/broadcasts.md) and the session briefing, only after you approve them once. When you open **Claude Code** or **Codex** from the ribbon menu or the command palette, the plugin first checks (`ss hooks status --agent claude|codex --json`). If the hooks are approved, the agent opens straight away. If not, a pop-up walks you through it:

![The hook approval pop-up for Claude Code](../../assets/screenshots/obsidian-hooks.png){ .shot width="520" }

| Step | What you see | What to do |
|---|---|---|
| 1 | **Hooks not authorized**: "Approve ShadowSync's hooks in Claude Code so it gets team broadcasts and the session briefing." | Click **Set up hooks**. |
| 2 | **Waiting for approval**, with a spinner. The agent opens in a terminal. | In Claude Code, accept **Trust this folder**. In Codex, choose **Trust all and continue**. |
| 3 | **Hooks authorized**: "Claude Code is ready." | Nothing: the pop-up closes on its own. |

While it waits, the plugin checks every 1.5 seconds, for up to 5 minutes. If nothing is approved by then, it goes back to step 1 with "Not approved yet. Try again." **Cancel** closes the pop-up; the agent keeps running either way, just without broadcasts arriving on their own.

The pop-up notes: **Approval is stored on this device.** It's kept in the agent's own settings on this machine (`~/.claude.json` for Claude Code, Codex's `config.toml`), not in the vault, so each machine approves once. Codex's approval covers every engagement; Claude Code's covers the vault folder, or a parent folder you trusted.

From a terminal, `ss hooks status` shows the same. See [Approving the hooks](../../guide/broadcasts.md#approving-the-hooks).
