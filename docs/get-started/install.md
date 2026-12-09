# Install ss

`ss` is one program. The installer downloads it from the [shadowsync-cli releases](https://github.com/MateoV101/shadowsync-cli/releases) on GitHub, checks it, and puts it on your machine. You don't install the Obsidian plugin yourself: `ss open` puts it in each vault.

## One-line install

=== "macOS and Linux"

    ```bash
    curl -fsSL https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.sh | sh
    ```

=== "Windows (PowerShell)"

    ```powershell
    irm https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.ps1 | iex
    ```

The installer:

1. Picks the build for your system (macOS, Linux or Windows; `amd64` or `arm64`).
2. Downloads it and `checksums.txt` from the same GitHub release, and checks the SHA-256. If it doesn't match, it stops and installs nothing.
3. Installs `ss`:

    | System | Where | PATH |
    |---|---|---|
    | macOS, Linux | `~/.local/bin/ss`, or over an existing `ss` on your PATH if its folder is writable, plus a `shadowsync` link next to it (the same command under a second name) | Never edits `~/.zshrc` or other shell files. If the folder isn't on your PATH, it prints the line to add. |
    | Windows | `%LOCALAPPDATA%\Programs\ShadowSync\ss.exe` | Adds the folder to your user PATH. Open a new terminal afterwards. |

    The new file replaces the old one in a single step, so a running `ss` is never left half-written.

4. Updates the ShadowSync plugin in vaults that already have it (only to a newer version), and restarts any background sync (`ss sync --watch`) so it runs the new `ss`.
5. Prints the next step: `ss login <server> <device code>`.

If `ss` on your PATH is a symlink (a developer build), the installer leaves it alone and installs to `~/.local/bin` instead. Set `SS_FORCE=1` to replace the symlink.

## Check it

```bash
ss version
```

!!! note "Linux: iproute2 has an `ss` too"
    If `ss --version` prints `ss utility, iproute2-...`, your shell runs iproute2's `ss` from `/usr/bin`, not ShadowSync's. Type `shadowsync` instead: it's the same command, so `shadowsync login …` and `shadowsync open …` work everywhere these docs say `ss`. To get `ss` back, open a new terminal, or put the install folder (`~/.local/bin` by default) before `/usr/bin` on your PATH by adding this line to `~/.bashrc` or `~/.zshrc`:

    ```bash
    export PATH="$HOME/.local/bin:$PATH"
    ```

    Then check that `ss --version` prints `ss` and its version, such as `ss 1.0.1`.

It prints the version of `ss`, the plugin in the vault you're in, and, once you're logged in, the server's version and the `ss` version it recommends. See [Keeping ss up to date](../guide/updating.md).

## Log in

Your admin gives you a device code, or you make one yourself in the web console (**Account → Devices → Add device**). Then:

```bash
ss login ss.example.com ssc_...
```

If the server doesn't accept this version of `ss` (the installer always takes the newest release), `ss` says so. Run `ss update` to install the version the server recommends. That can be an older version; `ss` asks before it goes back. Next: the [operator quickstart](operator.md).

## Install a specific version

=== "macOS and Linux"

    ```bash
    curl -fsSL https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.sh | SS_VERSION=1.0.0 sh
    ```

=== "Windows (PowerShell)"

    ```powershell
    $env:SS_VERSION = '1.0.0'; irm https://github.com/MateoV101/shadowsync-cli/releases/latest/download/install.ps1 | iex
    ```

A downloaded `install.sh` also takes `--version 1.0.0`, and `install.ps1` takes `-Version 1.0.0`.

## Install without internet access

Download these from the [release page](https://github.com/MateoV101/shadowsync-cli/releases) on a machine that has access, and copy them over:

- the archive for the target system: `ss_<version>_<os>_<arch>.tar.gz` for macOS and Linux, `.zip` for Windows (for example `ss_1.0.0_linux_amd64.tar.gz`);
- `checksums.txt` from the same release;
- `install.sh` or `install.ps1`.

Keep them in one folder and run:

=== "macOS and Linux"

    ```bash
    sh install.sh --archive ss_1.0.0_linux_amd64.tar.gz
    ```

=== "Windows (PowerShell)"

    ```powershell
    .\install.ps1 -Archive ss_1.0.0_windows_amd64.zip
    ```

`checksums.txt` must be next to the archive; the checksum is checked the same way.

To check where an archive was built, verify its GitHub attestation (needs the `gh` CLI):

```bash
gh attestation verify ss_1.0.0_linux_amd64.tar.gz --owner MateoV101
```

## Build from source

For development: see the [shadowsync-cli README](https://github.com/MateoV101/shadowsync-cli#readme). You need Go 1.27.4 or newer.

## Uninstall

1. **Log out.** `ss logout` forgets this machine's login. It doesn't tell the server, so ask an admin to revoke the device in the console as well.
2. **Stop background sync.** It keeps running after Obsidian and the agents exit. Each vault's process ID is in `.shadowsync/sync.pid`:

    ```bash
    kill "$(cat ~/ShadowSync/acme-corp/.shadowsync/sync.pid)"
    ```

3. **Remove `ss`**:

    | System | Remove |
    |---|---|
    | macOS, Linux | `d="$(dirname "$(command -v shadowsync)")" && rm "$d/ss" "$d/shadowsync"` (this finds ShadowSync's folder even when iproute2's `ss` comes first) |
    | Windows | the folder `%LOCALAPPDATA%\Programs\ShadowSync`, and its entry in your user PATH (search Windows settings for "environment variables") |

4. **Check its settings folder is gone.** `ss logout` empties it; delete what's left: `~/Library/Application Support/shadowsync` on macOS, `~/.config/shadowsync` on Linux, `%AppData%\shadowsync` on Windows, or `$SS_HOME` if you set it.
5. **Engagement folders** (`~/ShadowSync/` by default) stay. Delete the ones you no longer need; the server keeps the engagement. To keep a vault but drop the plugin, delete `.obsidian/plugins/shadowsync` in it.
