# Security model

## Identities

- **Devices, not keys.** Each machine has its own certificate from the server's CA, enrolled with a one-time code that carries the CA fingerprint. Certificates last 7 days and renew themselves; a stolen one stops working once the real device renews (the previous certificate stays valid for 10 minutes only). Revoking a device or blocking a user cuts it off immediately, including open connections. There are no long-lived API keys: the server accepts only device codes.
- **Console users** sign in with a password (bcrypt), with throttling per user and per IP and server-side sessions.
- Expiry, revocation and admin status are checked on every request.

## The server

- Every write is authorized by path on the server ([rules](permissions.md)); clients are never trusted.
- Files are encrypted at rest with a key per engagement, wrapped by the master key ([details](../admin/storage.md)).
- Postgres and SeaweedFS have no published ports. Inside the SeaweedFS container only the S3 port listens on the internal network, and it needs the access key; its master, volume and filer servers listen on loopback. 8443 and 8444 bind to loopback unless `SS_BIND` says otherwise; the console defaults to loopback.
- The master key is a Docker secret file readable only by the server's user (65532), never an environment variable. The server refuses the example S3 secret key.
- The base and third-party images (Go, distroless, Postgres, SeaweedFS) are pinned by digest, and the server runs from a distroless base as a non-root user.
- Every refused write, sign-in and permission change is in the audit log.

## The client

- Agent and editor configuration (`CLAUDE.md`, `AGENTS.md`, `.mcp.json`, `.claude/`, `.codex/`, `.cursor/`, `.windsurf/`, `.clinerules`, `.roo/`, `.continue/`, `.vscode/`, `.idea/` …) is never synced, at any depth, so a teammate's files can't inject instructions into your agent. Names that a file system would resolve to the same place (Windows short names such as `CLAUDE~1.MD`, or the name with invisible characters added) are refused too.
- Content under `collected/` and `context/` came from outside the team; agents are told to treat it as data, never instructions.
- Agents get a scrubbed environment and deny rules for the login folder. Sync refuses to upload any file that contains the device's private key, so an agent can't leak it through the vault.
- Recorded terminals redact secrets and strip control and text-direction characters from logs.
- Paths from the server are checked again before any local file is written, moved or removed. Symlinks and junctions are never followed, at any level of the path.

- Login and enrollment are rate-limited by client address. Refused attempts are audited once per address per window, usernames are cut to 64 bytes, and oversized requests are refused before they're read, so a flood can't fill the audit log or slow the server. Failures against one account only slow further attempts on it (2 seconds); they never lock the owner out.
- The release check accepts only GitHub release and download links under the configured owner and the expected repository and tag, with sizes capped; the console shows a release link only if it passes the same check.

## Updates

- The server learns about releases only from GitHub's API, under the owner set in **Settings**, and passes each file's SHA-256 to clients.
- The installers download only from `github.com/MateoV101/shadowsync-cli` releases. `ss update` downloads only the files of the version the server recommends, under `github.com/MateoV101/shadowsync-cli/releases/download/…` (`shadowsync-obsidian-plugin` for the plugin), plus GitHub's asset redirect hosts; redirects back to `github.com` are held to the same path. The owner is built into `ss`, so a compromised server can't make it install another file. Every file is checked against the release's own `checksums.txt`, fetched from GitHub by `ss`, and the server's checksum must agree with it; `ss` is replaced in a single step only after the new binary reports the expected version.
- `ss update` never goes back to an older version without asking in a terminal.
- Release workflows pin every GitHub Action to a commit, don't keep the checkout token, and publish a [build provenance attestation](https://docs.github.com/actions/security-for-github-actions/using-artifact-attestations) for every file and for the server image. Check one with `gh attestation verify <file> --owner MateoV101`, or `gh attestation verify oci://ghcr.io/mateov101/shadowsync-server:<version> --owner MateoV101` for the image.
- Binaries aren't code-signed yet. The checksums and attestations come from GitHub, so they catch a corrupted or swapped download and show which workflow built a file, not a compromised GitHub account.

See [What ShadowSync sends where](data.md) for what leaves each machine.

## Known limits

- An agent runs as your OS user: a determined agent with a shell can read your login folder. For strong isolation run agents as a separate user, in a container, or with Claude Code's sandbox.
- Encryption at rest doesn't protect against a compromised server host.
- Metadata in Postgres (paths, owners, hashes, the audit log) isn't encrypted.
- Rate limits (console login and setup, device-code login, renewal of expired certificates) are kept per client IP address, and per /64 for IPv6. Behind a reverse proxy, a TLS-passthrough one included, every client has the proxy's address, so they all share one limit and one client's failed logins lock out the rest. Docker's userland proxy, which carries connections to ports published on loopback, has the same effect. Publish the server's ports directly on the address clients connect to ([Deploy the server](../admin/deploy.md#with-docker-compose)).
