# Who can write where

The server is the only place these rules live. `ss` asks it which files it may edit, and the server checks every write again.

| Path | The person it belongs to | Other operators | Owner |
|---|---|---|---|
| `operators/<me>/**` | read and write | read | read |
| `facts/**` | any operator creates and edits; the creator deletes | | read and write |
| `context/**` | any operator creates; the creator edits and deletes | | read and write |
| `README.md`, `engagement/**`, anything else | read | read | read and write |
| `.obsidian/`, `.trash/`, `.shadowsync/`, agent config anywhere | never synced | | |

Viewers read everything and write nothing.

## Path rules

Every path is normalized before it's checked. The server refuses:

- traversal (`..`), control characters, text-direction characters, and trailing dots or spaces;
- characters Windows can't store (`:` and others) and Windows device names (`CON`, `nul.md`);
- names that collide with an existing file when case is ignored;
- `.git`, `.hg`, `.svn`, `.shadowsync` and agent configuration (Claude, Codex, Gemini, Cursor, Copilot) at any depth.

NFD Unicode names are converted to NFC. Contents are addressed by their SHA-256, so a failed upload never corrupts a stored version.
