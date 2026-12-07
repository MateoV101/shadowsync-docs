# Recorded terminal

```bash
ss terminal              # inside a vault
ss terminal acme-corp    # from anywhere
ss terminal --no-sync    # don't start background sync
```

Your own zsh or bash, with your config, inside a recorded terminal. It opens with a banner (the logo, **TERMINAL HOOKED**, the engagement, your user and the log folder), so you always know the terminal is recorded. `SS_NO_BANNER=1` leaves it out.

## What's logged

Every command run **inside an engagement folder**, like an agent's: the command, its output, exit status, folder and duration.

- Output has escape codes removed and progress bars collapsed, and is capped at 1 MiB per command.
- Secrets are redacted: ShadowSync device codes, private keys (PEM and PuTTY), the values of your environment variables whose names look secret (`*_TOKEN`, `*_SECRET`, `*PASSWORD*`, `*API_KEY*` …), `NAME=value`, `NAME = value`, `name: value` and JSON `"name": "value"` pairs with such names (`password`, `token`, `MYSQL_PWD` …), `--password`/`--token` style flags, `.netrc` passwords, Azure `AccountKey=`, `curl -u user:pass`, `-p`/`-pPASS` after `mysql` or `sshpass`, `smbclient -U user%pass`, `Authorization` and API-key headers, `user:pass@` in URLs, and common token formats (AWS, GitHub, GitLab, Slack, OpenAI, Anthropic, Google, JWTs).
- Redaction covers your own secrets only. Credentials, hashes and tickets taken from a target (`impacket`-style `user:pass@host`, `nxc -p`, `xfreerdp /p:`, NTLM hashes, Kerberos tickets) are findings, so they stay in the log; record them in `facts/credentials/`.
- Interactive tools (ssh, msfconsole, nc) work normally and are recorded too.
- Full-screen programs (editors, pagers, `top`) and agent sessions log only the command line.

## What isn't

- Commands run outside every engagement folder.
- Housekeeping: a command made only of tools like `cat`, `ls`, `cd`, `grep`, `sed`, `head`, `echo` that names no host, IP or URL (`cat notes.md`, `cd scans && ls`). `grep 10.0.0.5 scan.txt` or `cd x && nmap …` are still logged.
- Anything a viewer runs.

The log syncs to `operators/<me>/collected/raw/log/`, where teammates and their agents see it through `ss team` and `team_status`. A teammate can't forge lines in your log: edits to your folder by anyone else are reverted.

## Which shell

`ss terminal` records your `$SHELL`. To pick another:

```bash
ss config terminal shell /bin/bash
```

zsh and bash on macOS and Linux, including macOS's bash 3.2. Not available on Windows ([platform notes](../components/cli/platforms.md)).

## From Obsidian

The ShadowSync plugin's ribbon menu has **Open hooked terminal**, which runs `ss terminal` in the vault. See [Status bar and menus](../components/obsidian/status-bar.md#ribbon-menu).
