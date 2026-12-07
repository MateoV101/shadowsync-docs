# ss config

Per-machine settings: where engagement folders go, and how `ss claude`, `ss codex` and `ss terminal` start. They live in `config.json` in the ss home, never in a vault, so no teammate can change how your agent starts. The [Obsidian plugin's settings](../components/obsidian/settings.md) edit the same file.

```text
ss config                                show everything (all three launchers, set or default)
ss config path                           print the settings file's path
ss config --json                         everything as JSON, env values hidden

ss config vaults-dir <path>              where new engagement folders go (default ~/ShadowSync)

ss config claude|codex|terminal          show one launcher and how to change it
  claude|codex args <arg>...             arguments always passed first; what you type still wins
  claude|codex bin <path>                run this binary instead of the one on PATH
  claude|codex env NAME=value            add an environment variable; NAME= removes it
  claude|codex env NAME -                the same, reading the value from stdin (keeps it out of ps)
  terminal shell <path>                  the zsh or bash ss terminal records (default $SHELL)
  claude|codex|terminal reset            forget that launcher's settings
```

## Examples

```bash
ss config claude args --model opus
ss config claude args                        # clear them
ss config codex args -m gpt-5 --search
ss config codex bin ~/.local/bin/codex
ss config claude env HTTPS_PROXY=http://127.0.0.1:8080
ss config claude env HTTPS_PROXY=            # remove it
ss config terminal shell /bin/bash
ss config vaults-dir ~/Work/Engagements
ss claude --dry-run                          # see the final command
```

- Default arguments go before what you type, so a flag you type for one run still wins.
- `ss config` shows env variable names, never their values.
- `SS_*` variables can't be set this way: `ss` sets them itself.

## The file

```json
{
  "version": 1,
  "vaults_dir": "~/Work/Engagements",
  "vaults": {
    "acme-corp": "~/Work/Engagements/acme-corp"
  },
  "agents": {
    "claude":   {"bin": "", "args": ["--model", "opus"], "env": {"HTTPS_PROXY": "http://127.0.0.1:8080"}, "shell": ""},
    "codex":    {"bin": "", "args": [], "env": {}, "shell": ""},
    "terminal": {"bin": "", "args": [], "env": {}, "shell": "/bin/bash"}
  }
}
```

`vaults` maps each engagement to its folder (written by `ss open`); `vaults_dir` appears once you change it. `ss config path` prints where the file is. Prefer `ss config` over editing it by hand: it checks every value.
