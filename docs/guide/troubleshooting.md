# Troubleshooting

Start with these two commands. They say who you are, whether the server answers, and what sync is doing:

```bash
ss whoami
ss status
```

Background sync logs to `.shadowsync/sync.log` in the vault; in Obsidian, **Sync activity** in the status-bar menu shows the same log.

## ss prints "ss utility, iproute2"

On Linux, iproute2 has its own `ss` command in `/usr/bin`. If `ss --version` prints `ss utility, iproute2-...`, that one comes first on your PATH. Type `shadowsync` instead: the installer puts it next to `ss`, and it's the same command. To get `ss` back, open a new terminal, or put the install folder (`~/.local/bin` by default) before `/usr/bin` by adding this line to `~/.bashrc` or `~/.zshrc`:

```bash
export PATH="$HOME/.local/bin:$PATH"
```

Then check that `ss --version` prints `ss` and its version, such as `ss 1.0.1`. See [Install ss](../get-started/install.md#check-it).

## "This device needs to be re-linked"

The device certificate can't renew itself any more: the machine was offline for more than 120 days, or an admin revoked or replaced the device. Make a new device code (**Account → Devices → Add device**) and log in again:

```bash
ss login ss.example.com ssc_...
```

Your vaults stay as they are. A certificate that merely expired (a laptop that was off for a few weeks) renews itself on the next `ss` command, without a new code.

## Server unreachable, or a certificate error

- **"server unreachable" on the home screen, Offline in Obsidian**: check the VPN, then that the server's ports 8443 and 8444 answer from this machine. Sync carries on by itself once the server is back.
- **A certificate error at `ss login`**: the device code carries the fingerprint of the server's CA. A mismatch means you reached a different server than the one that made the code (a wrong address, a proxy that terminates TLS on 8444, or interception). Check the address with your admin. Don't work around it.
- **Ports 8443 and 8444 behind a proxy**: both must be TLS passthrough. See [Requirements and ports](../get-started/requirements.md#ports).

## The agent gets no broadcasts

1. Check the hooks are approved:

    ```bash
    ss hooks status
    ```

    If not: start `ss claude` and accept the folder trust prompt, or start `ss codex` and choose **Trust all and continue**. See [Approving the hooks](broadcasts.md#approving-the-hooks).

2. Check the agent was started with `ss claude` or `ss codex`, not plain `claude` or `codex`.
3. Check background sync is running (`ss status`, or the Obsidian status bar). It brings broadcasts into `.shadowsync/`; the hooks only read that copy.
4. `ss inbox --all` lists what this machine has received.

Codex only gets a broadcast while idle through `codex queue`, which is experimental. If it fails, the broadcast arrives with your next prompt; `sync.log` shows why.

## Background sync doesn't start

- **"it isn't a folder this machine set up"**: run `ss open <engagement>` once for this folder.
- **"SS_NO_BACKGROUND_SYNC is set"**: unset it in your shell profile.
- **"Sync off" in Obsidian**: the plugin can't run `ss`. Check **Settings → ShadowSync → Advanced settings → Path to ss**. It must be an absolute path to an executable named `ss`, outside the vault.

## The plugin is missing or old

- **No ShadowSync icon in Obsidian**: run `ss open <engagement>` again; it reinstalls the plugin. Then enable community plugins if Obsidian asks.
- **An old plugin**: `ss update` and `ss open` replace older copies (never newer ones). Reload Obsidian afterwards. `ss version` shows the installed and bundled versions.

## A conflict file appeared

`name.conflict-<device>-<time>.md` next to a note means you and someone else changed the same lines (or a non-note file) between syncs. The server's version is the main file; yours is the copy. Merge by hand, then delete the copy. See [Sync and conflicts](sync.md#conflicts).

## My edit was undone

You changed a file you can't write (a teammate's folder, or `engagement/` if you're not the owner). Sync reverted it and kept your version in `.shadowsync/rejected/<time>/`. Copy what you need into your own folder. See [Who can write where](../reference/permissions.md).

## ss says the server needs another version

Run `ss update`. See [Keeping ss up to date](updating.md).

## Still stuck

Send your admin the output of `ss whoami`, `ss status` and `ss version`, and the end of `.shadowsync/sync.log`. None of them contain your certificate or keys.
