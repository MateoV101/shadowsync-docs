# Operator quickstart

From nothing to an agent working in the engagement vault. You need a ShadowSync account (your admin creates it) and [Obsidian](https://obsidian.md) on this machine. See [Requirements](requirements.md).

## 1. Install ss

=== "macOS and Linux"

    ```bash
    curl -fsSL https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.sh | sh
    ```

=== "Windows (PowerShell)"

    ```powershell
    irm https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.ps1 | iex
    ```

Details, pinning a version and offline installs: [Install ss](install.md).

On Linux, check that `ss --version` prints `ss` and its version, such as `ss 1.0.1`. If it prints `ss utility, iproute2-...`, you're running iproute2's `ss`: use `shadowsync`, the same command, wherever this guide says `ss`, or open a new terminal or run `export PATH="$HOME/.local/bin:$PATH"` (and add it to `~/.bashrc` or `~/.zshrc`). See [Install ss](install.md#check-it).

## 2. Log in

Sign in to the web console with the temporary password your admin gave you and choose your own. Then create a device code for this machine (**Account → Devices → Add device**); the console shows the exact command:

```bash
ss login ss.example.com ssc_...
```

Give just the host name or IP (or paste the console link); `ss` knows the ports. The code carries the server's CA fingerprint, so the first connection can't be intercepted. It works once: afterwards the machine has its own device certificate, which renews itself.

If `ss` says the server needs another version, run `ss update`.

```bash
ss whoami
```

![ss whoami](../assets/screenshots/terminal-whoami.png)

## 3. Open the engagement

```bash
ss open acme-corp
```

The first time, this creates `~/ShadowSync/acme-corp`, syncs it, sets up Obsidian for the vault (the ShadowSync plugin and sensible defaults) and opens Obsidian on it. Later runs just open it.

On first open, Obsidian asks whether to trust the vault's plugins: choose **Trust author and enable plugins**. It's safe here because `.obsidian/` is never synced; the plugins in it came from your own `ss`.

!!! danger "No active testing until scope is set and confirmed"
    Before anyone runs a scan or sends a request to a target, `engagement/scope.md` must list the targets under `in_scope`, and you must have checked it against the client's authorization. Agents won't do anything active while scope is empty or unclear: they ask you first. Your own commands aren't blocked, so the check is yours. See [Scope](../guide/team-and-scope.md#scope).

## What ShadowSync adds to Obsidian

`ss open` installs the ShadowSync plugin in the vault. Everything below comes from it.

![The acme-corp vault in Obsidian, with ShadowSync's places marked](../assets/screenshots/obsidian-overview.png){ .shot }

1. **ShadowSync menu**: the radar icon in the left ribbon. Agents, terminals and the vault folder.
2. **Sync status**: bottom right. Click it for sync, engagement status and team broadcasts.
3. **Settings**: Obsidian's gear, bottom left, then **ShadowSync** under *Community plugins*. Quicker: **ShadowSync settings…** at the bottom of menu 1 or 2.

The folders on the left (`context`, `engagement`, `facts`, `operators`) are the shared engagement vault: see [The vault](../guide/vault.md).

The first time a vault opens, ShadowSync offers a two-minute guided tour of these places. It shows the ribbon and status-bar menus, the command palette, and then opens the plugin settings to point at agent flags and environment variables. **Maybe later** asks again the next time you open the vault; finishing or ending the tour stops it for that vault; **Don't show this again** stops it for every vault on this machine. Replay it any time with **ShadowSync: Show the tour** in the command palette, or **Show the tour** in the settings header; both open the welcome first.

### 1. Ribbon menu

The radar icon in the left ribbon opens the vault folder, a plain terminal, the [recorded terminal](../guide/terminal.md), Claude Code or Codex, each started in the vault with ShadowSync's tools and hooks. **ShadowSync settings…** at the bottom opens the plugin's settings.

![The ShadowSync ribbon menu](../assets/screenshots/obsidian-ribbon-menu.png){ .shot width="300" }

### 2. Status bar

Bottom right: **Up to date** when synced, **Syncing** with progress, **Offline, retrying** when the server can't be reached, **Update needed** when the server wants another `ss`. Click it to sync now, see the engagement's status and sync activity, read team broadcasts, send one, or open **ShadowSync settings…**. All states: [Status bar and menus](../components/obsidian/status-bar.md).

![The status bar menu](../assets/screenshots/obsidian-status-menu.png){ .shot width="300" }

### Team broadcasts

What teammates and their agents broadcast in the last 30 days, updated live and filtered by findings, data or notes. Broadcasts at or above your minimum severity also pop up. **Broadcast to team…** sends one.

![Team broadcasts](../assets/screenshots/obsidian-broadcasts.png){ .shot }

### 3. Settings

Choose **ShadowSync settings…** in the ribbon or status-bar menu, or open Obsidian's settings (the gear at the bottom left, or ⌘, / Ctrl+,) and choose **ShadowSync** under *Community plugins*. It shows the plugin, `ss` and server versions, and is where you change how ShadowSync works on this machine.

![Settings → ShadowSync: versions and sync](../assets/screenshots/obsidian-settings.png){ .shot }

- **Sync**: start sync automatically, sync and broadcast notifications, the minimum severity that pops up, and the sync state with **Sync now**.
- **Agent configuration**: a card each for Claude Code and Codex. Hide it from the ribbon, point to another executable, add default arguments (for example `--model opus`) and environment variables. The command preview shows what will run.

![Agent configuration](../assets/screenshots/obsidian-settings-agents.png){ .shot }

- **Hooked terminal**: which shell the recorded terminal uses.
- **Workspace**: where `ss open` puts new engagements, and which terminal app opens: Terminal or iTerm2 on macOS, or a command of your own.

![Workspace settings](../assets/screenshots/obsidian-settings-workspace.png){ .shot }

These are the same settings as [`ss config`](../reference/ss-config.md), so you can change them here or in the terminal. They stay on this machine and are never synced: no teammate can change how your agents start. Every setting: [Plugin settings](../components/obsidian/settings.md).

## 4. Start an agent

```bash
cd ~/ShadowSync/acme-corp
ss claude          # or: ss codex, ss terminal
```

!!! warning "Agents run as you"
    The agent has your OS user's access, including your files and your ShadowSync login. For client data that matters, run it as a separate OS user, in a container or VM, or with Claude Code's sandbox ([Limits of the protection](../guide/agents.md#limits-of-the-protection)).

Or use the ShadowSync icon in Obsidian's left ribbon: **Open Claude Code**, **Open Codex** or **Open hooked terminal**.

The first time, approve ShadowSync's hooks so the agent gets team broadcasts:

- **Claude Code** asks whether you trust the folder: accept it.
- **Codex** asks you to review hooks: check that the list shows only `ss inbox --hook codex`, then choose **Trust all and continue**.

The hooks run your own `ss` to read the vault's local broadcast inbox. They never use the network or run anything else. Exactly what you approve: [What you're approving](../guide/broadcasts.md#what-youre-approving).

Obsidian walks you through this when you start an agent from the ribbon ([Hook approval](../components/obsidian/hooks.md)). Background sync starts on its own with the first agent or terminal.

Run `ss` on its own for the home screen: who you are, whether the server is reachable, and what you can do from here.

![The ss home screen](../assets/screenshots/terminal-home.png)

## 5. Send your first broadcast

When you confirm something the team should know, write the note, then tell everyone:

```bash
ss broadcast --kind finding --severity high --note facts/findings/sqli-orders.md \
  "SQLi in /api/orders" "id param, boolean-based blind"
```

Teammates' agents see it at their next step, and Obsidian shows them a pop-up. Your own agent does this for you when it confirms a finding. See [Broadcasts](../guide/broadcasts.md).

## Next

- [Your first engagement](../guide/first-engagement.md): a working day, step by step.
- [The vault](../guide/vault.md): what goes where.
- [Before, during and after testing](../guide/checklist.md): the daily checklist.
- [Your agent and the team](../guide/agent-team.md): everything you can do with the team by hand, your agent does too.
- [Agents](../guide/agents.md) and the [recorded terminal](../guide/terminal.md).
