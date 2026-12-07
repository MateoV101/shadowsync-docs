# Versions and updates

ShadowSync has three released parts, each with its own version: the server ([shadowsync-server](https://github.com/MateoV101/shadowsync-server/releases)), `ss` ([shadowsync-cli](https://github.com/MateoV101/shadowsync-cli/releases)) and the Obsidian plugin ([shadowsync-obsidian-plugin](https://github.com/MateoV101/shadowsync-obsidian-plugin/releases)). They follow semantic versioning and all start at 1.0.0. What changed is in the [changelog](../changelog/index.md).

The server is the one that decides: it checks GitHub for releases and tells `ss` and the plugin which versions to install. Operators update with `ss update` ([Keeping ss up to date](../guide/updating.md)).

## Which versions go together

Each release carries a small `release.json` saying which server version it needs (and, for the plugin, which `ss`). From that, the server works out:

- **Accepted `ss`**: at least the server's minimum (1.0.0 for a 1.x server), the same major version as the server, and not a release that needs a newer server.
- **Recommended `ss`**: the newest accepted release. It can be older than the newest release on GitHub, if that one needs a newer server.
- **Recommended plugin**: the newest plugin release this server supports that works with the recommended `ss`.

Upgrade the server first; clients follow.

## The Settings page

**Settings** in the console (admins) shows:

![Settings: versions and update check](../assets/screenshots/console-settings-light.png#only-light){ .shot }
![Settings: versions and update check](../assets/screenshots/console-settings-dark.png#only-dark){ .shot }


| Component | This server | Recommended for clients | Latest release |
|---|---|---|---|
| ss-server | its version, with **update available** when GitHub has a newer one | | link to the release |
| ss (CLI) | the oldest `ss` it accepts | the recommended `ss` | link to the release |
| Obsidian plugin | installed by `ss` | the recommended plugin | link to the release |

Below it: when it last checked, and the last error if a check had problems. **Check now** checks right away.

The **Update check** settings:

| Setting | What | Default |
|---|---|---|
| **Daily update check** | once a day, ask GitHub for new releases. Off: `ss` and the plugin are told only what the server already knows. | on |
| **Release source** | the GitHub owner the releases come from, and whether to include pre-releases (only for testing release candidates). `ss update` only installs from `MateoV101`, whatever is set here | `MateoV101`, no pre-releases |

The server checks at start-up when the last check is more than a day old, then once a day. It reads public releases without a GitHub login: one check is a few requests, well inside GitHub's limit of 60 an hour for anonymous requests. If a check fails, it keeps the last good data. The Overview shows an alert when a newer server is available, and when devices run an `ss` that is behind or too old ([alerts](console.md#alerts)). The Devices page shows each device's `ss` and plugin version.

## Servers without internet

Turn **Daily update check** off. Nothing then contacts GitHub, and the server keeps recommending what it last knew (nothing, if it never checked).

Operators install and update `ss` from release files copied in by hand: see [Install without internet access](../get-started/install.md#install-without-internet-access). To upgrade the server, build its image from a copy of the repository.

## Upgrading the server

1. Read the [changelog](../changelog/index.md) for the new version. If your stack has no `seaweedfs` service yet, follow [Moving to SeaweedFS](storage.md#moving-from-minio-to-seaweedfs) instead.
2. **Dump Postgres** and keep the copy off the server ([Backups](backups.md)):

    ```bash
    docker compose -f deploy/docker-compose.yml exec -T postgres \
      pg_dump -U shadowsync -Fc shadowsync > shadowsync-before-1.0.1.pgdump
    ```

3. Get the new version and rebuild:

    ```bash
    git fetch --tags && git checkout v1.0.1
    docker compose -f deploy/docker-compose.yml up -d --build
    ```

    With Portainer, set `SS_IMAGE` to `ghcr.io/mateov101/shadowsync-server:1.0.1`, the image the release publishes (or build it from `deploy/Dockerfile` with that tag). Compose only recreates the container when the image name changes. The data volumes are kept either way.

4. Check it: `curl -k https://<host>:8444/v1/health` shows the new version, and so does the console's sidebar footer. Database changes are applied automatically at start-up, in one transaction.

Operators' `ss` keeps working as long as the new server still accepts it; Settings and the Devices page show who should update.

### Rolling back

Deploy the previous image again. If the new version changed the database, restore the dump you took in step 2 into an empty database first ([Backups](backups.md#dump-and-restore-postgres)): an older server refuses to start on a database a newer one has changed ("database schema version … is newer than this server supports").
