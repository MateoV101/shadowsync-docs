# Admin troubleshooting

For problems on an operator's machine, start with [their troubleshooting page](../guide/troubleshooting.md). Server logs: `docker compose -f deploy/docker-compose.yml logs ss`.

## The server doesn't start

| Log says | Fix |
|---|---|
| `SS_S3_SECRET_KEY is the example placeholder or shorter than 16 characters` | set a long random `S3_SECRET_KEY` in `deploy/.env` (`openssl rand -hex 24`) |
| `database URL required (SS_DATABASE_URL)` | the compose file sets it; when running by hand, set `SS_DATABASE_URL` or `--db` |
| `master key … isn't readable by uid 65532` | the server runs as user 65532 and Docker mounts the key file with its owner and mode from the host. Run `sudo chown 65532:65532 deploy/master.key` and `sudo chmod 0400 deploy/master.key` (with Portainer: the `master_key` file in the `shadowsync-secrets` volume). |
| `encryption: …` about the master key | the master key is missing, or isn't the one this data was encrypted with. Put back the right `master.key`. A wrong key is never accepted. |
| `database schema version … is newer than this server supports` | the database was used by a newer server. Deploy that version again, or restore the dump taken before the upgrade. |
| compose says a variable must be set | `POSTGRES_PASSWORD` or `S3_SECRET_KEY` is missing from `deploy/.env` |
| `seaweedfs` exits: `S3_ACCESS_KEY and S3_SECRET_KEY may only contain …` | the keys may only use letters, digits and `. _ ~ + / = -`; make a new secret with `openssl rand -hex 24` |

`ss` waits for Postgres and SeaweedFS to be healthy; if it never starts, check their logs too (`logs postgres`, `logs seaweedfs`).

## Locked out of the console

An admin can reset anyone's password from their user page. If no admin can sign in, run this inside the server container:

```bash
docker compose -f deploy/docker-compose.yml exec ss /ss-server reset-password --user admin
```

It prints a temporary password, and the user's sessions end. Wrong passwords are limited per address, not per account, so an attacker can't lock someone out: 5 tries per user and address, and 20 failures per address, in 15 minutes. After 20 failures for one account from anywhere, each further attempt for it is slowed by 2 seconds, but the right password still works. Waiting also works.

## The setup code is lost

Until the first admin exists, a new one is printed at every start, and `/data/setup-code` holds the current one. To make a fresh one:

```bash
docker compose -f deploy/docker-compose.yml exec ss /ss-server setup-code
```

## Operators can't connect

- **From their machine**: `curl -k https://<host>:8444/v1/health` must answer. If not: `SS_BIND`, the firewall, the VPN.
- **Certificate errors at `ss login`**: `SS_HOSTS` must contain the name or IP they use. It's written into the server certificate on first start only, so a name added later isn't picked up: have operators use one of the original names.
- **Through a proxy**: 8443 and 8444 must be TLS passthrough; only the console (8445) can be terminated at the proxy.
- **"needs to be re-linked"**: the device was revoked, or offline for more than 120 days. Give them a new device code.

## An operator's agent gets no broadcasts

Usually the hooks aren't approved on their machine (`ss hooks status`), or the agent wasn't started with `ss claude`/`ss codex`. On the server side, check the engagement isn't archived and they aren't a viewer trying to send. See [Broadcasts](../guide/broadcasts.md#approving-the-hooks).

## Storage keeps growing

Old versions are kept until the periodic cleanup (every 6 hours) deletes what nothing uses; **Overview → Cleanup…** runs it now. Archive finished engagements: an archive is one compressed zip, and the individual files are deleted. If the bucket has versioning on, deletes only add markers: add a lifecycle rule ([Storage](storage.md)).

## The update check shows an error

**Settings** shows the last error. Common causes: no outbound access to `api.github.com` (turn the check off on servers without internet), GitHub's rate limit for anonymous requests (60 an hour per IP address, shared with anything else on that address: wait an hour, then **Check now**), or a mistyped release owner.

## Devices show "too old"

Their `ss` is below the minimum this server accepts. They run `ss update`, which installs the version the server recommends ([Keeping ss up to date](../guide/updating.md)).
