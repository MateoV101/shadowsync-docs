# Windows, macOS and Linux

`ss` is built for macOS, Linux and Windows, on `amd64` and `arm64`. macOS and Linux are the main platforms; Windows works with the limits below.

## macOS

- **Install**: `curl … | sh` ([Install ss](../../get-started/install.md)) puts `ss` in `~/.local/bin`. It never edits `~/.zshrc`; if that folder isn't on your PATH, add the line the installer prints.
- **Not code-signed.** The binaries aren't signed or notarized. Files downloaded with `curl` aren't quarantined, so the installer's `ss` runs without a Gatekeeper prompt. If you download an archive with a browser instead, macOS may block it: clear the flag with `xattr -d com.apple.quarantine ss`, or use the installer's `--archive` option.
- **Settings folder**: `~/Library/Application Support/shadowsync`.
- **Terminals from Obsidian** open in Terminal or iTerm2.
- **Recorded terminal**: zsh or bash, including the bash 3.2 that comes with macOS.

## Linux

- **Install**: the same `curl … | sh`, into `~/.local/bin`.
- **Settings folder**: `~/.config/shadowsync` (or `$XDG_CONFIG_HOME/shadowsync`).
- **Terminals from Obsidian** open with `x-terminal-emulator`; set a custom command in the [plugin settings](../obsidian/settings.md#workspace) if your desktop doesn't have it.
- **Recorded terminal**: zsh or bash.

## Windows

- **Install**: `irm … | iex` in PowerShell puts `ss.exe` in `%LOCALAPPDATA%\Programs\ShadowSync` and adds that folder to your user PATH. Open a new terminal afterwards.
- **Settings folder**: `%AppData%\shadowsync`.
- **No recorded terminal.** `ss terminal` needs a pseudo-terminal, which this build of `ss` doesn't have on Windows; it stops with "recorded terminals need macOS or Linux". Use `ss claude` or `ss codex`, which save their tool output to the vault as usual.
- **No home screen.** `ss` on its own prints the command overview instead of the interactive home screen.
- **Terminals from Obsidian**: there's no default. Choose **Custom command** under the plugin's **Terminal application** setting. The command the plugin passes in `{cmd}` is a POSIX shell command (`cd <vault> && exec ss claude`), so the custom command must run it in a POSIX shell.
- **Agents**: Claude Code and Codex must be installed and on your PATH, as on the other systems.
- **`ss update`** replaces `ss.exe` (keeping the old one as `ss.old`) but doesn't restart background sync: start it again from Obsidian or with `ss sync --start` in the vault.

Windows is tested in CI only; report problems on [GitHub](https://github.com/MateoV101/shadowsync-cli/issues).
