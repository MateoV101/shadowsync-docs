# ss-server

```text
ss-server serve                                 run the server
ss-server reset-password --user NAME            local recovery: a temporary password
ss-server setup-code                            a fresh setup code while no admin exists
ss-server version                               print the version
```

Every command that opens the database takes `--db` or `SS_DATABASE_URL`. The recovery commands need the data folder, so run them inside the server container:

```bash
docker compose -f deploy/docker-compose.yml exec ss /ss-server reset-password --user admin
```

## serve

Every flag can also be set with its environment variable. Flags given on the command line win.

| Flag | Environment | Default | What |
|---|---|---|---|
| `--db` | `SS_DATABASE_URL` | (required) | Postgres URL |
| `--data` | `SS_DATA` | `./ss-data` | data folder: CA, server certificate, setup code, and files with fs storage |
| `--host` | `SS_HOSTS` | `localhost,127.0.0.1` | names and IPs in the server certificate (first start only) |
| `--api` | `SS_API_ADDR` | `:8443` | vault API (mutual TLS) |
| `--enroll` | `SS_ENROLL_ADDR` | `:8444` | device login and renewal |
| `--console` | `SS_CONSOLE_ADDR` | `:8445` | web console; `--console=` disables it (an empty `SS_CONSOLE_ADDR` is ignored) |
| `--storage` | `SS_STORAGE` | `fs` | `fs` or `s3` |
| `--encryption` | `SS_ENCRYPTION` | `auto` | for a new data folder: `auto`, `on` or `off`; fixed afterwards |
| `--master-key-file` | `SS_MASTER_KEY_FILE` | `<data>/master.key` | the master key; keep it off the data volume |
| `--max-file-size` | | 64 MiB | largest file accepted |
| `--max-user-storage` | `SS_MAX_USER_STORAGE` | 50 GiB | most bytes of live files one user may own across all engagements; uploads past it get 507; 0 disables |
| `--gc-interval` | `SS_GC_INTERVAL` | `6h` | storage cleanup interval; 0 disables |
| `--gc-grace` | `SS_GC_GRACE` | `1h` | cleanup never deletes content younger than this |
| `--reap-delay` | `SS_REAP_DELAY` | `1m` | delete replaced or deleted content this long after the write |
| `--broadcast-retention` | `SS_BROADCAST_RETENTION` | `720h` (30 days) | delete older team broadcasts; 0 keeps them |
| `--audit-retention` | `SS_AUDIT_RETENTION` | `336h` (14 days) | delete older audit records; 0 keeps them |
| `--expired-renew-grace` | `SS_EXPIRED_RENEW_GRACE` | `2880h` (120 days) | how long an expired device may still renew; 0 disables |

## Other environment variables

| Variable | What |
|---|---|
| `SS_S3_ENDPOINT`, `SS_S3_BUCKET`, `SS_S3_ACCESS_KEY`, `SS_S3_SECRET_KEY`, `SS_S3_REGION`, `SS_S3_TLS=1` | S3 storage |
| `SS_MASTER_KEY` | the master key itself (base64), e.g. from a secret store, instead of a file |
| `SS_CONSOLE_CERT`, `SS_CONSOLE_KEY` | a certificate for the console instead of the server's own (e.g. a publicly trusted one) |

## Endpoints

`GET https://<host>:8444/v1/health` returns `{"status":"ok","version":"1.0.0"}`. `GET /v1/versions` on 8443 tells a device which versions to install. See [ss-server](../components/server/index.md#endpoints-you-might-call).
