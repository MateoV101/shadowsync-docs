# Monitoring and health

## Health endpoint

```bash
curl -k https://<host>:8444/v1/health
```

```json
{"status":"ok","version":"1.0.0"}
```

It's on the login port (8444), needs no certificate, and answers as soon as the server is up. It doesn't check Postgres or storage: the server refuses to start without them, and errors after that show in the log and the console. Use it for uptime checks and to confirm the version after an upgrade. `-k` is needed because the certificate comes from the server's own CA (or pass `--cacert` with `/data/ca/ca.crt` copied from the `ss-data` volume).

The Docker health checks cover Postgres (`pg_isready`) and SeaweedFS (its master and S3 gateway); `ss` starts only once both are healthy.

## Logs

```bash
docker compose -f deploy/docker-compose.yml logs -f ss
```

The server logs one JSON object per line to stderr: start-up checks, background jobs (archive, restore, export), storage cleanup, retention of audit records and broadcasts, the update check, and errors. Forward them to your log system as they are. Requests are not logged one by one; who did what is in the audit log.

At start-up, look for warnings about encryption at rest (a data folder created without it) and S3 versioning (deletes only add delete markers; see [Storage](storage.md)).

## In the console

- **Overview → Security & health**: denied requests and failed sign-ins in the last 24 hours, running archive and restore jobs, users who can't sync yet, idle engagements, reclaimable space, a newer server release, devices on an old `ss`. See [alerts](console.md#alerts).
- **Overview → Storage**: live content, older versions, reclaimable space and archives, and **Cleanup…**.
- **Audit log**: every sign-in, admin action and denied request, kept for 14 days (`--audit-retention`). Filter by **Denied** to see refused writes and sign-ins.
- **Devices**: devices not seen for 30 days, devices that must re-link, and each device's `ss` and plugin version.
- **Settings**: the server version, the latest releases, and whether the last update check worked.

## What to watch

| Signal | Where | Act when |
|---|---|---|
| `/v1/health` | uptime check | it stops answering |
| Disk | the host: Postgres, SeaweedFS and `ss-data` volumes | below what the next archive or upload needs |
| Denied requests | Overview, audit log | a burst of failed sign-ins or refused writes from one user or IP |
| Backups | your backup job | the last Postgres dump is older than your policy |
| Update check | Settings | it shows an error for days, or a server update is available |
| Certificates | Devices | many devices stale or needing re-link |
