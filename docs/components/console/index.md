# Web console

The web console is part of `ss-server`: a single-page app on port 8445 (`https://<host>:8445`), plus these docs at `/docs/`. Nothing to install. Source: [shadowsync-server](https://github.com/MateoV101/shadowsync-server) (`internal/console/`).

A guided tour with screenshots is in the [Admin guide](../../admin/console.md); what non-admins see is in [Your account and devices](../../guide/account.md).

## Who sees what

| Page | Admins | Members |
|---|---|---|
| **Overview**: counts, alerts, storage, recent activity | yes | |
| **Engagements** | all; manage any | the ones they're on; owners manage theirs; anyone can create one |
| **Users** | yes | |
| **Teams** | yes | |
| **Devices** | every device and pending codes; revoke | their own devices and codes |
| **Audit log** | yes | |
| **Settings**: versions, update check and password rules | yes | |
| **Help → Docs** | yes | yes |
| **Account** | yes | yes |

The sidebar footer has **Take the tour**, your name (links to **Account**), the theme switch (system, light, dark), **Log out** and the server version (*ShadowSync v1.0.0*).

## Docs

**Help → Docs** opens `/docs/` in a new tab: this site, built into the server, so it always matches the server's version. It needs a signed-in session, admin or not; a signed-out visitor goes to the sign-in page and then on to the page they asked for.

## Sign-in and sessions

- Passwords follow the admin's rules (at least 6 characters, 12 by default, at most 72 bytes, with optional minimums for uppercase letters, lowercase letters, digits and symbols) and are bcrypt-hashed. New users and password resets get a temporary password that must be replaced first.
- The console remembers the last username in the browser (never the password).
- Sessions are server-side, with a 30-minute idle and 12-hour absolute timeout; cookies are `HttpOnly; Secure; SameSite=Strict`.
- Failed sign-ins are throttled per user and IP (5 per 15 minutes) and per IP (20); after 20 failures for one account from anywhere, its attempts are answered one at a time, slowly. Unknown users get the same error as wrong passwords.
- Every change needs a same-origin request with a JSON body. Changing a password ends that user's sessions.
- Admin status and blocking are checked on every request, so changes apply to live sessions.
- The very first sign-in creates the first admin and needs the one-time setup code from the server log ([First admin](../../admin/first-admin.md)).

## Certificate

The console uses the server's own certificate by default, so browsers warn until you trust the server's CA. To use a publicly trusted certificate instead, set `SS_CONSOLE_CERT` and `SS_CONSOLE_KEY` ([ss-server](../../reference/ss-server.md#other-environment-variables)).
