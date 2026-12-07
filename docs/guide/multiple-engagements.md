# Several engagements

One folder per engagement:

```bash
ss open acme-corp
ss open globex-ext
```

- **The folder decides the engagement.** `.shadowsync/vault.json` binds a folder to one engagement, and every `ss` command (and the Obsidian plugin) finds it by walking up from the current directory. `ss claude` in `~/ShadowSync/globex-ext/operators/me/notes` works on globex-ext.
- **Your login is shared.** One login per machine covers every engagement you're a member of. `ss whoami` lists them.
- **Each engagement is its own Obsidian vault**, with its own background sync and its own `team_status`, and an agent's vault tools reach only that vault. Nothing crosses between engagements.

Engagement folders go under `~/ShadowSync/` by default. To change where new ones go:

```bash
ss config vaults-dir ~/Work/Engagements
```
