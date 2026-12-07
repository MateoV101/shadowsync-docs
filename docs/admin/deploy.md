# Deploy the server

The server runs as three containers: `ss` (the server), `postgres` (users, devices, engagements, file versions, the audit log and the wrapped encryption keys) and `seaweedfs` (the encrypted file contents, served over S3). Only `ss` publishes ports; Postgres and SeaweedFS sit on an internal Docker network.

Source: [shadowsync-server](https://github.com/MateoV101/shadowsync-server) on GitHub. Check the [requirements and ports](../get-started/requirements.md) first.

## With Docker Compose

```bash
git clone https://github.com/MateoV101/shadowsync-server
cd shadowsync-server
cp deploy/.env.example deploy/.env
(umask 077; openssl rand -base64 32 > deploy/master.key)
sudo chown 65532:65532 deploy/master.key
sudo chmod 0400 deploy/master.key
```

The server runs as user 65532, and Docker Compose mounts `master.key` with the owner and mode it has on the host (it ignores `uid`, `gid` and `mode` on file secrets), so the file must belong to 65532. A key that only your own user can read stops the server at start-up with `master key … isn't readable by uid 65532`. Read it later with `sudo`. Docker Desktop on macOS and Windows doesn't need the `chown`.

To deploy a specific release, check out its tag first: `git checkout v1.0.0`.

Edit `deploy/.env`:

| Variable | What |
|---|---|
| `S3_ACCESS_KEY` | the S3 access key, for SeaweedFS and the server. The example value `shadowsync` is fine. |
| `S3_SECRET_KEY` | a long random secret (`openssl rand -hex 24`): letters, digits and `. _ ~ + / = -` only. The server refuses the placeholder. |
| `POSTGRES_PASSWORD` | the database password: hex only, e.g. `openssl rand -hex 24`, because it goes into the database URL unescaped. Read when the database volume is first created. |
| `SS_HOSTS` | the names and IPs operators use to reach the server, e.g. `ss.example.com,192.0.2.10`. They go into the server certificate on first start. |
| `SS_BIND` | the interface for 8443 and 8444, e.g. your WireGuard address. Default: loopback only. |
| `SS_CONSOLE_BIND` | the interface for the console (8445). Keep it on loopback or the VPN. |
| `SS_MASTER_KEY_PATH` | where the master key file is, relative to `deploy/`. Default `./master.key`. |

!!! warning "Publish the ports directly"
    Login and enrollment rate limits are kept per client IP address (per /64 for IPv6). Publish 8443, 8444 and 8445 on the address clients actually connect to, for example `SS_BIND` and `SS_CONSOLE_BIND` set to your WireGuard address. Behind a reverse proxy, every client has the proxy's address. Docker's userland proxy does the same for ports published on loopback (the default), so the server sees one gateway address for everyone. Either way, all clients share one limit, and one client's failed logins lock the others out for 15 minutes.

Then build and start it, and read the setup code from the log:

```bash
docker compose -f deploy/docker-compose.yml up -d --build
docker compose -f deploy/docker-compose.yml logs ss
```

The image is tagged `ghcr.io/mateov101/shadowsync-server:1.0.0`, the name each release publishes to GitHub's container registry. The Compose file always builds it from your checkout (`pull_policy: build`) and never pulls it.

```text
==== ShadowSync setup ====
Open the console at https://<host>:8445 and create the first admin.
Setup code: XXXX-XXXX-XXXX-XXXX
==========================
```

Next: [create the first admin](first-admin.md).

!!! danger "Back up the master key"
    `deploy/master.key` encrypts every stored file. Losing it loses all data. Keep a copy away from the server. It's mounted as a Docker secret, never passed as an environment variable.

## With Portainer

`deploy/portainer-stack.yml` is the same stack for Portainer, without a build step:

1. Get the server image `ghcr.io/mateov101/shadowsync-server:1.0.0`: pull the one the release publishes (check it with `gh attestation verify oci://ghcr.io/mateov101/shadowsync-server:1.0.0 --owner MateoV101`), or build it on the host from `deploy/Dockerfile` with that tag. SeaweedFS and Postgres are pulled from Docker Hub, pinned by digest.
2. Create the external volume `shadowsync-secrets` holding `master_key` (owner 65532, mode 0400).
3. Create the stack from `deploy/portainer-stack.yml` and set `S3_SECRET_KEY`, `POSTGRES_PASSWORD`, `SS_HOSTS`, `SS_BIND`, `SS_CONSOLE_BIND`, and optionally `S3_ACCESS_KEY`, `SS_IMAGE` (default `ghcr.io/mateov101/shadowsync-server:1.0.0`), `SEAWEEDFS_IMAGE` and `POSTGRES_IMAGE`.

Upgrading a stack that doesn't have a `seaweedfs` service yet? Move its bucket first: [Moving to SeaweedFS](storage.md#moving-from-minio-to-seaweedfs).

## Check it

```bash
curl -k https://<host>:8444/v1/health
```

```json
{"status":"ok","version":"1.0.0"}
```

`-k` is needed because the server's certificate comes from its own CA. See [Monitoring and health](monitoring.md).

## Upgrading

Dump Postgres first, then deploy the new version. The data volumes are kept, and schema changes are applied at start-up. The full procedure: [Versions and updates](updates.md#upgrading-the-server).

## Without Docker

For development. It still needs a Postgres; `make test-db` starts a throwaway one.

```bash
export SS_DATABASE_URL='postgres://ss:ss@127.0.0.1:55432/ss?sslmode=disable'
go run ./cmd/ss-server serve --data ./ss-data
```

It stores files on local disk (`--storage fs`) and prints the setup code on first start. All flags are in the [ss-server reference](../reference/ss-server.md).
