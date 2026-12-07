# Storage and encryption

File contents are stored in an S3 bucket (or on local disk with `--storage fs`), addressed by their SHA-256. Metadata (paths, owners, versions, the audit log) is in [Postgres](backups.md).

The Docker stacks run [SeaweedFS](https://github.com/seaweedfs/seaweedfs) as the S3 store: one `seaweedfs` container with its data in the `seaweedfs-data` volume, reachable only from the internal Docker network and only with the access key from `deploy/.env`. The server creates the bucket (`shadowsync`) at start-up. Any other S3-compatible store works too: set the `SS_S3_*` [variables](../reference/environment.md).

## Encryption at rest

On for every new data folder.

- **Keys:** each engagement has its own 256-bit data key, wrapped by the server's master key and stored in Postgres.
- **Contents:** sealed with chunked AES-256-GCM, so truncation, reordering, bit flips and moving a stored object to another engagement or name are all detected.
- **Object names:** an HMAC of the content hash, so the bucket doesn't reveal which known files it holds.

**What it protects:** the bucket and its backups. Someone who copies them gets ciphertext. **What it doesn't:** a compromised server host, which needs the key to serve files. Paths, owners and hashes in Postgres aren't encrypted.

The mode is fixed when the data folder is created (`--encryption auto|on|off`). A wrong master key is refused at start-up, and so is a missing one once data exists.

## Cleanup

When a file is overwritten or deleted, its previous content is deleted about a minute later (`--reap-delay`), unless another file still uses it. A periodic cleanup catches anything missed: every 6 hours (`--gc-interval`), or when an admin presses **Cleanup** on the Overview page. Content younger than an hour (`--gc-grace`) is always kept. Any error aborts a cleanup run with nothing deleted.

!!! note "S3 versioning"
    If the bucket has versioning on, deletes only add delete markers. The server warns about this at start-up; add a lifecycle rule that expires old versions.

## Compression

Sync traffic is gzipped when it helps: downloads, snapshots and the change feed, and uploads that shrink by at least 10% (a 1.2 MB nmap XML travels as 35 KB). Already-compressed formats, small payloads, the event stream, sign-in and the console are never compressed. The size limit applies to the inflated size, and every download is checked against its hash.

## Moving from MinIO to SeaweedFS

Stacks from before SeaweedFS ran MinIO as the `minio` service. MinIO is archived and no longer publishes images, so move the bucket to SeaweedFS once. The server encrypts every object before storing it and names it by an HMAC, so copying the objects as they are is enough: nothing is re-encrypted, and Postgres doesn't change.

The idea: stop the stack, start the old MinIO and the new SeaweedFS side by side on a temporary network, copy the bucket with rclone, check the copy, then start the new stack. The server never runs against a half-copied bucket, and the MinIO volume is only read.

**Before you start**

- Keep the MinIO image on the host until the move is checked: it can't be pulled or rebuilt any more. Find it with `docker image ls | grep -i minio`, and don't run `docker system prune -a` or `docker image prune -a` in the meantime.
- Find the project name. It prefixes the volumes: `docker volume ls | grep minio-data` shows, for example, `deploy_minio-data` for `deploy/docker-compose.yml`, or `shadowsync_minio-data` for a Portainer stack named `shadowsync`.
- Keep a copy of the current compose file (or the Portainer stack's file and variables) for rolling back.
- Old `deploy/.env` files keep working: `MINIO_ROOT_USER` and `MINIO_ROOT_PASSWORD` are used when `S3_ACCESS_KEY` and `S3_SECRET_KEY` aren't set, so SeaweedFS gets the same keys MinIO had. Rename them when convenient. The secret may only use letters, digits and `. _ ~ + / = -`; `openssl rand -hex 24` values qualify.

**Steps**

1. **Dump Postgres**, with the old stack still running, and keep the copy off the server:

    ```bash
    docker compose -f deploy/docker-compose.yml exec -T postgres \
      pg_dump -U shadowsync -Fc shadowsync > shadowsync-before-seaweedfs.pgdump
    ```

2. **Stop the server and the stack**: `docker compose -f deploy/docker-compose.yml stop`, or **Stop this stack** in Portainer. Volumes are kept.

3. **Set the values** the next commands use: the project name, the MinIO image, and the keys from `deploy/.env` or the Portainer stack (`MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD`). `read -rs` keeps the secret out of the shell history:

    ```bash
    P=deploy
    OLD_IMAGE=shadowsync/minio:RELEASE.2025-04-22T22-12-26Z
    AK=shadowsync
    read -rs SK
    ```

4. **Start both stores side by side** on a temporary network: MinIO on its old volume, and SeaweedFS on the volume the new stack will use, `${P}_seaweedfs-data`. Give them 15 seconds to start.

    ```bash
    docker network create ss-migrate
    docker run -d --name ss-minio-old --network ss-migrate \
      -v "${P}_minio-data:/data" \
      -e MINIO_ROOT_USER="$AK" -e MINIO_ROOT_PASSWORD="$SK" \
      "$OLD_IMAGE" server /data
    docker run -d --name ss-seaweedfs-new --network ss-migrate \
      -v "${P}_seaweedfs-data:/data" \
      -e AWS_ACCESS_KEY_ID="$AK" -e AWS_SECRET_ACCESS_KEY="$SK" \
      chrislusf/seaweedfs:4.56@sha256:01e431db4f26c46be5c9a038e52931e7a067066b4d1fa3cbf08f720481f8466d \
      server -ip=127.0.0.1 -ip.bind=127.0.0.1 -s3 -s3.ip.bind=0.0.0.0 -s3.port=8333 \
      -s3.iam=false -s3.port.iceberg=0 -s3.port.lance=0
    ```

5. **Copy the bucket and check the copy.** rclone runs as a container on the same network, with both endpoints set from the environment:

    ```bash
    rcl() {
      docker run --rm --network ss-migrate \
        -e RCLONE_CONFIG_OLD_TYPE=s3 -e RCLONE_CONFIG_OLD_PROVIDER=Minio \
        -e RCLONE_CONFIG_OLD_ENDPOINT=http://ss-minio-old:9000 \
        -e RCLONE_CONFIG_OLD_ACCESS_KEY_ID="$AK" -e RCLONE_CONFIG_OLD_SECRET_ACCESS_KEY="$SK" \
        -e RCLONE_CONFIG_NEW_TYPE=s3 -e RCLONE_CONFIG_NEW_PROVIDER=SeaweedFS \
        -e RCLONE_CONFIG_NEW_ENDPOINT=http://ss-seaweedfs-new:8333 \
        -e RCLONE_CONFIG_NEW_ACCESS_KEY_ID="$AK" -e RCLONE_CONFIG_NEW_SECRET_ACCESS_KEY="$SK" \
        rclone/rclone:1.76.0@sha256:7cbeec24a44f206067597c0368be4de90ae19a64d5113c7d1938bd737a81e466 "$@"
    }
    rcl sync old:shadowsync new:shadowsync --checksum --progress
    rcl check --download old:shadowsync new:shadowsync
    rcl size old:shadowsync
    rcl size new:shadowsync
    ```

    `rcl check` must end with `0 differences found`, and both sizes must match. `--download` compares the contents byte for byte: large objects uploaded in parts have no plain MD5 to compare, so a hash-only check would skip them. Any S3 copy tool works the same way (for example `aws s3 sync` through a local folder); rclone copies directly between the two endpoints.

6. **Remove the temporary containers and network.** The volumes stay.

    ```bash
    docker rm -f ss-minio-old ss-seaweedfs-new
    docker network rm ss-migrate
    ```

7. **Swap the compose file and start.** With Docker Compose, check out the new version and start it; `--remove-orphans` removes the stopped `minio` container, not its volume:

    ```bash
    git fetch --tags && git checkout v1.0.0
    docker compose -f deploy/docker-compose.yml up -d --build --remove-orphans
    ```

    Compose warns that `${P}_seaweedfs-data` "already exists but was not created by Docker Compose". That's expected: it's the volume you just filled, and Compose uses it.

    With Portainer, pull or build the new `ghcr.io/mateov101/shadowsync-server` image, replace the stack's file with the new `deploy/portainer-stack.yml`, drop `MINIO_IMAGE` from the variables (set `S3_SECRET_KEY` and `S3_ACCESS_KEY`, or keep the old names), and update the stack. If the old `minio` container is still listed, remove it, not its volume.

8. **Check it.**

    - `curl -k https://<host>:8444/v1/health` returns `{"status":"ok",…}`.
    - `docker compose -f deploy/docker-compose.yml logs ss` shows no `s3:` errors.
    - An operator's `ss sync` finishes without errors, and an older file, written before the move, opens.

**Rolling back**

Nothing in Postgres or in the MinIO volume changed.

1. Stop the stack.
2. If anything was uploaded after the switch, it exists only in SeaweedFS. Copy it back: repeat steps 4 to 6, running `rcl copy new:shadowsync old:shadowsync` instead of `sync`, so nothing in MinIO is deleted.
3. Put back the old compose file (or the Portainer stack's old file and variables), start it with `--remove-orphans`, and check `/v1/health`.

If the new server version also changed the database, restore the dump from step 1 first ([Rolling back](updates.md#rolling-back)).

**Afterwards**

After a week or two of normal work and a fresh [backup](backups.md), remove the old volume (`docker volume rm ${P}_minio-data`) and the MinIO image.
