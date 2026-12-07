# ss-server changelog

The server: sync API, storage, device login, the web console and these docs. [Releases on GitHub](https://github.com/MateoV101/shadowsync-server/releases).

## 1.0.0

The first release.

- One shared vault per engagement: a sync API with a change log, live events, snapshots and version history, and every write checked by path on the server ([who can write where](../reference/permissions.md)).
- Device login with single-use device codes that pin the server's CA; 7-day device certificates that renew themselves, and can renew up to 120 days after expiry.
- Roles per engagement (owner, operator, viewer), admins, and teams that grant a role on every engagement they're attached to.
- Encryption at rest with a key per engagement, wrapped by a master key; content-addressed storage on S3 (SeaweedFS in the Docker stacks) or local disk; cleanup of unused content; gzip for sync traffic.
- Postgres for all metadata, with schema changes applied at start-up.
- Team broadcasts: stored per engagement for 30 days, announced live, rate-limited, refused when they contain invisible characters.
- Archive, restore and export of engagements as background jobs, verified before anything is deleted.
- Web console: Overview with alerts and acknowledgements, Engagements, Users, Teams, Devices (with `ss` and plugin versions), Audit log with filters and paging, Settings for versions and update checks, Account, and these docs at `/docs/`.
- Users can be blocked (sign-in, devices and team access stop at once) and unblocked, and a blocked user can be deleted for good; the audit log keeps their name and the name is retired.
- A storage quota of 50 GiB of live files per user across all engagements (`--max-user-storage`, 0 disables).
- Password rules set by admins: minimum length from 6 to 64 (12 by default) and minimum counts of uppercase letters, lowercase letters, digits and symbols.
- Daily check of GitHub releases for the server, `ss` and the plugin; `GET /v1/versions` tells each device which versions to install.
- Docker Compose and Portainer stacks with Postgres and SeaweedFS, base and third-party images pinned by digest; the server image `ghcr.io/mateov101/shadowsync-server`, published with build provenance; `GET /v1/health` reports the version.
