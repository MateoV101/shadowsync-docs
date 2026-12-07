# ss-server

`ss-server` is the server: the vault API, device login and renewal, the web console, the write rules, team broadcasts, encrypted storage and the update check. Source and releases: [shadowsync-server](https://github.com/MateoV101/shadowsync-server) on GitHub.

## Run modes

| Mode | For | How |
|---|---|---|
| Docker Compose | most deployments | `deploy/docker-compose.yml`: `ss`, Postgres and SeaweedFS ([Deploy the server](../../admin/deploy.md#with-docker-compose)) |
| Portainer | hosts managed with Portainer | `deploy/portainer-stack.yml` with prebuilt images ([Deploy the server](../../admin/deploy.md#with-portainer)) |
| Binary | development | `ss-server serve` with a Postgres URL; files on local disk ([Without Docker](../../admin/deploy.md#without-docker)) |

The image is `ghcr.io/mateov101/shadowsync-server:<version>` (for example `ghcr.io/mateov101/shadowsync-server:1.0.0`), published to GitHub's container registry with each release, a static binary on a distroless base (Debian 13), running as user 65532; the master key file must be readable by that user ([Deploy the server](../../admin/deploy.md#with-docker-compose)).

## What it keeps

| Where | What |
|---|---|
| Postgres | users, devices, engagements, file versions, the change log, broadcasts, the audit log, settings, and the engagement keys wrapped by the master key |
| SeaweedFS or another S3 store, or `/data/blobs` | file contents, encrypted per engagement, and archives |
| `/data` (`ss-data` volume) | the CA and server certificate, the setup code until the first admin exists |
| The master key | a Docker secret file (`deploy/master.key`), or `SS_MASTER_KEY` |

Backups need all four: [Backups](../../admin/backups.md).

## Listeners

| Port | Listener | Authentication |
|---|---|---|
| 8443 | vault API | mutual TLS: each device's certificate |
| 8444 | device login, certificate renewal, health | server TLS; rate-limited |
| 8445 | web console and `/docs/` | password and session cookie |

## Endpoints you might call

| Endpoint | Port | What |
|---|---|---|
| `GET /v1/health` | 8444, no authentication | `{"status":"ok","version":"1.0.0"}`: for uptime checks ([Monitoring](../../admin/monitoring.md)) |
| `GET /v1/versions` | 8443, any device | the server's version, the latest server release, and the `ss` and plugin versions this server recommends for the caller's system, with their download URL and SHA-256, the oldest `ss` it accepts, and whether the calling `ss` is accepted or should update. `ss version` and `ss update` use it. |

Everything else on 8443 is the sync protocol `ss` speaks; it isn't a public API.

## Commands, flags and environment

`ss-server serve`, `reset-password`, `setup-code` and `version`, every flag and environment variable: [ss-server reference](../../reference/ss-server.md) and [Environment variables](../../reference/environment.md#ss-server).

## Updates

The server checks GitHub for new releases of itself, `ss` and the plugin once a day, and tells clients which versions to install. See [Versions and updates](../../admin/updates.md).
