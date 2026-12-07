# Environment variables

## ss

Variables you can set for `ss`:

| Variable | What |
|---|---|
| `SS_HOME` | where `ss` keeps its login and settings, instead of `~/Library/Application Support/shadowsync` (macOS), `~/.config/shadowsync` (Linux) or `%AppData%\shadowsync` (Windows). The Obsidian plugin has a setting for it. |
| `SS_VAULTS_DIR` | where new engagement folders go; overrides `ss config vaults-dir` (default `~/ShadowSync`). The older name `SS_VAULTS` is still read. |
| `SS_VAULT` | the engagement folder for `ss claude`, `ss codex`, `ss team`, `ss broadcast`, `ss inbox`, `ss hooks status`, `ss vault check` and `ss version`, instead of the folder you're in. `--vault` wins over it. `ss sync` and `ss status` don't read it. |
| `SS_SERVER`, `SS_DEVICE_CODE` | log a fresh machine in on first use, with a server and a device code. Never replaces a working login. `ss login <server>` without a code also reads `SS_DEVICE_CODE`. |
| `SS_API_URL` | the vault API's address, when it isn't the server's host on port 8443 (same as `ss login --api`) |
| `SS_NO_BACKGROUND_SYNC` | any value: agents, recorded terminals and Obsidian don't start background sync on this machine |
| `SS_NO_CODEX_QUEUE` | any value: background sync doesn't hand broadcasts to idle Codex sessions with `codex queue`. The older `SS_CODEX_QUEUE=0` still works. |
| `SS_NO_BANNER` | any value: `ss terminal` doesn't print its banner |
| `SS_NO_LAUNCH` | any value: `ss open` sets up without starting Obsidian |
| `SS_BIN` | the path of `ss` that Codex's hooks run; `ss` sets it for agents (below), and the hooks fall back to `ss` on your PATH |
| `NO_COLOR` | any value: plain output |
| `TERM` | `dumb`: plain output, and `ss` on its own prints the command overview instead of the home screen |

For testing and development only; they may change without notice:

| Variable | What |
|---|---|
| `SS_CERT_CHECK_INTERVAL` | internal: how often background sync checks whether the device certificate needs renewing (a duration such as `1s`; default `1h`) |
| `SS_RELEASES_URL` | testing: a release host that `ss update` also accepts downloads from, and that `install.sh` downloads from instead of `https://github.com`. It must be `https://`, or `http://` to `localhost` or a loopback address: `ss` ignores any other value and the installers refuse it. `ss` never passes it to agents |

The installers read three more:

| Variable | What |
|---|---|
| `SS_VERSION` | `install.sh`: install this version instead of the latest (PowerShell: `-Version`) |
| `SS_FORCE` | `1`: replace an `ss` that is a symlink (a developer build) |
| `SS_INSTALL_DIR` | install `ss` into this folder instead of `~/.local/bin` |

## What ss sets for agents

`ss claude` and `ss codex` start the agent with:

| Variable | Value |
|---|---|
| `SS_VAULT` | the vault's folder |
| `SS_OPERATOR` | your user name |
| `SS_ENGAGEMENT` | the engagement |
| `SS_BIN` | the absolute path of this `ss` |
| `PATH` | your PATH, plus the folder `ss` is in if it was missing |

They remove `SS_DEVICE_CODE`, `SS_SERVER` and `SS_API_URL`. `SS_HOME` is passed through. Variables you add with `ss config claude env NAME=value` are added; `SS_*` names can't be set that way.

The recorded terminal sets `SS_SHELL=1` and `SS_AGENT=human` in the shell it records.

## What ss reads from agents and the system

| Variable | Why |
|---|---|
| `CLAUDE_CONFIG_DIR` | where Claude Code keeps `.claude.json`, to see whether you trusted the vault folder (default: your home folder) |
| `CODEX_HOME` | where Codex keeps `config.toml`, to see whether you approved the hooks and to configure its MCP servers (default `~/.codex`) |
| `SHELL` | the shell `ss terminal` records, unless `ss config terminal shell` says otherwise |
| `XDG_CONFIG_HOME`, `APPDATA` | where Obsidian keeps its list of vaults, on Linux and Windows |

## ss-server

Every `serve` flag has an environment variable; flags on the command line win. Defaults are in the [ss-server reference](ss-server.md#serve).

| Variable | Flag | What |
|---|---|---|
| `SS_DATABASE_URL` | `--db` | Postgres URL (required) |
| `SS_DATA` | `--data` | data folder: CA, server certificate, setup code, files with fs storage |
| `SS_HOSTS` | `--host` | names and IPs in the server certificate (first start only) |
| `SS_API_ADDR` | `--api` | vault API listen address (`:8443`) |
| `SS_ENROLL_ADDR` | `--enroll` | login and renewal listen address (`:8444`) |
| `SS_CONSOLE_ADDR` | `--console` | console listen address (`:8445`); `--console=` disables it, an empty variable is ignored |
| `SS_STORAGE` | `--storage` | `fs` or `s3` |
| `SS_ENCRYPTION` | `--encryption` | `auto`, `on` or `off`, for a new data folder |
| `SS_MASTER_KEY_FILE` | `--master-key-file` | the master key file |
| `SS_GC_INTERVAL` | `--gc-interval` | storage cleanup interval |
| `SS_GC_GRACE` | `--gc-grace` | cleanup never deletes content younger than this |
| `SS_REAP_DELAY` | `--reap-delay` | delete replaced content this long after the write |
| `SS_BROADCAST_RETENTION` | `--broadcast-retention` | how long broadcasts are kept |
| `SS_AUDIT_RETENTION` | `--audit-retention` | how long audit records are kept |
| `SS_EXPIRED_RENEW_GRACE` | `--expired-renew-grace` | how long an expired device may still renew |
| `SS_MAX_USER_STORAGE` | `--max-user-storage` | most bytes of live files one user may own across all engagements |

Without a flag:

| Variable | What |
|---|---|
| `SS_MASTER_KEY` | the master key itself (base64), e.g. from a secret store, instead of a file |
| `SS_S3_ENDPOINT`, `SS_S3_BUCKET`, `SS_S3_ACCESS_KEY`, `SS_S3_SECRET_KEY`, `SS_S3_REGION`, `SS_S3_TLS=1` | S3 storage (defaults: `seaweedfs:8333`, `shadowsync`, region `us-east-1`, no TLS) |
| `SS_CONSOLE_CERT`, `SS_CONSOLE_KEY` | a certificate for the console instead of the server's own |

## deploy/.env

Read by `deploy/docker-compose.yml` (and set in Portainer for `deploy/portainer-stack.yml`). The compose file turns them into the server's variables above.

| Variable | What |
|---|---|
| `S3_ACCESS_KEY` | the S3 access key, for SeaweedFS and the server (default `shadowsync`) |
| `S3_SECRET_KEY` | the S3 secret key, for SeaweedFS and the server; letters, digits and `. _ ~ + / = -` only; the placeholder is refused |
| `POSTGRES_PASSWORD` | the database password; hex only, e.g. `openssl rand -hex 24` |
| `SS_HOSTS` | names and IPs operators use |
| `SS_BIND` | interface for 8443 and 8444 (default `127.0.0.1`) |
| `SS_CONSOLE_BIND` | interface for 8445 (default `127.0.0.1`) |
| `SS_MASTER_KEY_PATH` | the master key file, relative to `deploy/` (default `./master.key`) |
| `POSTGRES_IMAGE` | optional: the Postgres image (default `postgres:17.12`, pinned by digest) |
| `SEAWEEDFS_IMAGE` | optional: the SeaweedFS image (default `chrislusf/seaweedfs:4.56`, pinned by digest) |
| `SS_IMAGE` | Portainer only: the server image |

Older `deploy/.env` files keep working: see [Moving to SeaweedFS](../admin/storage.md#moving-from-minio-to-seaweedfs).
