# Devices and enrollment

Each machine that runs `ss` is a **device** with its own certificate. Devices are added only with single-use device codes.

## Enrolling a machine

1. **Account → Devices → Add device** (or an admin, on the user's page or **Devices → Add device**) creates a one-time **device code** (`ssc_…`). It enrolls one machine and expires after 15 minutes (1 hour or 24 hours if chosen).
2. On the machine: `ss login <host> ssc_…`. The code carries the server CA's fingerprint, so the first connection can't be intercepted, and a mistyped code is refused before anything is sent.
3. The machine gets a device certificate. The code is never stored.

## Renewal

Device certificates last 7 days and renew themselves at half-life over mutual TLS: from any `ss` command and from the background sync, which checks hourly and after the machine wakes. A machine that was offline longer can still renew for up to 120 days after expiry (`--expired-renew-grace`), without a new code.

A device that was revoked, replaced or expired for longer "needs to be re-linked": `ss whoami`, `ss status`, `ss sync` and the background sync say so. Fix it with a new code: `ss login <host> <new code>`.

## The Devices page

![Devices](../assets/screenshots/console-devices-light.png#only-light){ .shot }
![Devices](../assets/screenshots/console-devices-dark.png#only-dark){ .shot }

Admins see every device; members see their own. Filter by user and status, or search.

| Column | What |
|---|---|
| Device | its name, and when it was added |
| User | whose it is (admins only) |
| Last seen | the last request from it |
| ss | the `ss` version it last reported, and its system. **update 1.0.1** when the server recommends a newer one; **too old** when it's below the minimum the server accepts. |
| Plugin | the Obsidian plugin version it last reported, with the same badges |
| Certificate | when its current certificate expires |
| Status | see below |

| Status | Meaning |
|---|---|
| active | seen recently |
| stale | not seen for 30 days |
| needs re-link | expired beyond the renewal window |
| revoked | cut off |

**Revoke** (admins) cuts a lost or retired machine off immediately, including connections already open. After a renewal, the previous certificate keeps working for 10 minutes only, so a copied certificate stops working once the real device renews.

The **Pending codes** tab lists device codes that haven't been used yet, until they're used, cancelled or expire.
