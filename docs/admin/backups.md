# Backups

## The database

The server keeps its metadata in **Postgres**: users, devices, engagements, file versions, the change log, the audit log and the wrapped engagement keys. Set it with `--db` or `SS_DATABASE_URL`:

```text
postgres://shadowsync:<password>@postgres:5432/shadowsync?sslmode=disable
```

The compose files run it as the `postgres` service on the internal network, with no published port. Schema changes are applied automatically at start-up.

## What a restorable backup needs

| What | Where | Why |
|---|---|---|
| The master key | `deploy/master.key` (a Docker secret) | decrypts everything |
| Postgres | the `pg-data` volume | metadata and the wrapped engagement keys |
| File contents | the S3 bucket, in the `seaweedfs-data` volume (or `/data/blobs`) | the encrypted files |
| The `/data` volume | `ss-data` | the CA and server certificate (devices trust this CA) |

!!! danger "Postgres holds the keys"
    The engagement keys are stored in Postgres, wrapped by the master key. Losing the database loses every file, exactly like losing the master key. Copying the SeaweedFS volume alone is not a backup.

## Dump and restore Postgres

```bash
# dump
docker compose -f deploy/docker-compose.yml exec -T postgres \
  pg_dump -U shadowsync -Fc shadowsync > shadowsync-$(date +%F).pgdump

# restore into an empty database
docker compose -f deploy/docker-compose.yml exec -T postgres \
  pg_restore -U shadowsync -d shadowsync < shadowsync-<date>.pgdump
```

Copy the bucket with any S3 tool (for example `rclone sync`, as in [Moving to SeaweedFS](storage.md#moving-from-minio-to-seaweedfs)), or copy the `seaweedfs-data` volume while `seaweedfs` is stopped. The objects are already encrypted, so a plain copy is enough.

Run the dump on a schedule (cron or a scheduled container) and keep copies off the server, together with a copy of the master key stored separately. Always take one before [upgrading the server](updates.md#upgrading-the-server).

## Restoring the whole server

On a new host: put back the master key, the `ss-data` volume and the `seaweedfs-data` volume (or bucket), start the `postgres` service alone (`docker compose -f deploy/docker-compose.yml up -d postgres`), restore the dump into it, then start the stack. Devices keep working, because the CA in `/data` is the same.

Test a restore now and then on a spare host: a backup you've never restored is a guess.
