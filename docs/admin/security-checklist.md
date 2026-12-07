# Security checklist

Go through this after deploying, and again after changes. Background: [Security model](../reference/security.md).

## Network

- [ ] `SS_BIND` puts 8443 and 8444 on the VPN interface, not on every interface.
- [ ] `SS_CONSOLE_BIND` keeps the console (8445) on loopback or the VPN, never the internet.
- [ ] A firewall allows 8443 and 8444 only from the operators' network.
- [ ] If a proxy sits in front, 8443 and 8444 are TLS passthrough (devices pin the server's CA, and the server identifies devices by their certificate).
- [ ] Postgres and SeaweedFS publish no ports (the compose files don't; keep it that way).

## Secrets

- [ ] `S3_SECRET_KEY` and `POSTGRES_PASSWORD` are long random values, not the examples.
- [ ] `deploy/master.key` is owned by 65532 (the server's user) with mode 0400, and a copy is kept away from the server and away from the backups.
- [ ] `deploy/.env` and `deploy/master.key` aren't committed anywhere.
- [ ] Encryption at rest is on (the start-up log says so; it's on for every new data folder).

## Accounts

- [ ] The first admin uses a strong password, and there are at least two admins, so one lost password doesn't lock you out.
- [ ] Every person has their own user; nobody shares an account.
- [ ] Temporary passwords are handed over on a channel you trust. The Overview flags users who haven't replaced theirs.
- [ ] People get the lowest role that works: viewer where they only need to read.
- [ ] Leavers are blocked (**Users → Block user**), and deleted once nothing needs their account. Their files stay readable by the team.

## Devices

- [ ] Device codes are short-lived (15 minutes by default) and created only when someone is ready to use them.
- [ ] Lost or retired machines are revoked at once (**Devices**).
- [ ] Devices not seen for 30 days are checked, and revoked if no longer used.

## Operation

- [ ] Postgres is dumped on a schedule, kept off the server, and a restore has been tested ([Backups](backups.md)).
- [ ] The audit log is reviewed, especially denied requests. Keep it longer than 14 days (`--audit-retention`) if your policy needs it.
- [ ] The update check is on (or, offline, someone watches the releases), and the server is upgraded when a release fixes a security issue ([Versions and updates](updates.md)).
- [ ] Operators run a recent `ss`: the Devices page shows versions.

## Operators' machines

- [ ] Agents are started with `ss claude` and `ss codex`, never plain `claude` or `codex` in a vault.
- [ ] Where the risk of prompt injection from target data is high, agents run as a separate OS user, in a container, or in Claude Code's sandbox ([limits](../guide/agents.md#limits-of-the-protection)).
- [ ] Nobody connects engagement vaults to Obsidian Sync or another sync service.
- [ ] Credentials go in `facts/credentials/`, never in broadcasts.
