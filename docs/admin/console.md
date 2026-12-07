# Web console tour

`https://<host>:8445`. Admins see and manage everything. Other users see the engagements they're on, their own devices and their account ([what members see](../guide/account.md)). The sidebar footer shows the server's version, for example *ShadowSync v1.0.0*.

## Signing in

![Console sign-in](../assets/screenshots/console-login-light.png#only-light){ .shot }
![Console sign-in](../assets/screenshots/console-login-dark.png#only-dark){ .shot }

The console remembers the last username in the browser, so next time only the password is asked. There's no checkbox, and the password is never stored. Session and password rules are in [Web console](../components/console/index.md#sign-in-and-sessions).

The first time you sign in, after choosing your own password if you were given a temporary one, a welcome dialog offers a short guided tour of the console, including an engagement's activity feed and its people and access. **Start guided tour** begins it; **Maybe later** asks again at your next sign-in, unless you tick **Don't show this again**. While the tour runs, every page shows sample data (engagements such as acme-corp and globex-ext, a few users, devices and audit events) under a **Sample data — tour in progress** banner, so the console looks alive even on a new server, and nothing can be changed. When you finish or end the tour, or open a page that isn't part of it, the console loads your real data again. Finishing or ending the tour also stops it from being offered again. **Take the tour**, just above your name at the bottom of the sidebar, opens the welcome again so you can replay the tour at any time. The server remembers the choice per user, so it doesn't depend on the browser.

## Overview

Counts (engagements, operators, devices, live content), **Security & health** alerts, storage use with **Cleanup…**, active engagements and the latest activity.

![Overview](../assets/screenshots/console-overview-light.png#only-light){ .shot }
![Overview](../assets/screenshots/console-overview-dark.png#only-dark){ .shot }

### Alerts

| Alert | When | Links to |
|---|---|---|
| Denied requests, failed sign-ins | any denied request in the last 24 hours | the audit log, filtered |
| *acme is archiving / restoring* | an archive or restore job is running | the engagement |
| *bob has no device yet* | a user with no device, who can't sync | their devices |
| *bob hasn't signed in and chosen a password yet* | a user still on their temporary password | their page |
| Idle engagement | an active engagement with no writes for 30 days: an archive candidate | the engagement |
| Reclaimable space | an engagement with more than 1 GiB (and over 10% of its storage) reclaimable | Overview: run cleanup |
| Server update | a newer ShadowSync server release is available | Settings |
| Old `ss` | devices running an `ss` older than the server accepts | Devices |
| `ss` update | devices that can update to the recommended `ss` | Devices |

**Acknowledging.** The check mark next to an alert hides it; **Acknowledge all** hides every open one. An acknowledgement is kept per browser and per admin, for 30 days, and only for that exact alert: a new denied request, another device falling behind or a newer release shows a new alert. **Show acknowledged** lists the hidden ones, and **Restore** brings one back.

## Engagements

Every engagement with its owner, members, storage and last write, filtered by active, archived or all. **New engagement** creates one; you become its owner.

![Engagements](../assets/screenshots/console-engagements-light.png#only-light){ .shot }
![Engagements](../assets/screenshots/console-engagements-dark.png#only-dark){ .shot }

An engagement's page:

- stat cards: **Members**, **Files**, **Live content** and **Broadcasts · 24 h**, and **Export zip** in the header;
- **Activity**: the [team broadcasts](../guide/broadcasts.md) feed, newest first, each linked to its note (refreshed every 30 seconds while you use the page);
- **People and access**: **Members** with each person's role, how they got it (directly or through a team) and the storage they use, and **Teams**. **Add member**, **Attach team**, change roles, remove;
- **Audit trail** for this engagement (admins);
- **Storage** and **Settings** (**Change owner**, **Restore**);
- **Danger zone**: **Archive**. See [Engagements](engagements.md).

![An engagement](../assets/screenshots/console-engagement-light.png#only-light){ .shot }
![An engagement](../assets/screenshots/console-engagement-dark.png#only-dark){ .shot }

## Users

Create users (each gets a temporary password), make or remove admins, reset passwords, and block, unblock or delete them. A user's page shows their engagements, teams, devices (with `ss` and plugin versions and when each was last seen), pending device codes and account details. See [Users, roles and teams](users-and-roles.md).

![Users](../assets/screenshots/console-users-light.png#only-light){ .shot }
![Users](../assets/screenshots/console-users-dark.png#only-dark){ .shot }

## Teams

Every team, its members and the engagements it's attached to. **New team** creates one. A team's page adds and removes members and has **Delete team**. Teams are attached to engagements on the engagement's page.

![Teams](../assets/screenshots/console-teams-light.png#only-light){ .shot }
![Teams](../assets/screenshots/console-teams-dark.png#only-dark){ .shot }

![A team](../assets/screenshots/console-team-light.png#only-light){ .shot }
![A team](../assets/screenshots/console-team-dark.png#only-dark){ .shot }

## Devices

Every machine that runs `ss`: its user, when it was last seen, its `ss` and plugin versions, its certificate and status. Tabs: **Devices** and **Pending codes**. See [Devices and enrollment](devices.md).

![Devices](../assets/screenshots/console-devices-light.png#only-light){ .shot }
![Devices](../assets/screenshots/console-devices-dark.png#only-dark){ .shot }

## Audit log

Every sign-in, admin action and denied request, newest first. Records older than 14 days are deleted (`--audit-retention`).

- **Filters**: search (actor, action, path), action type (read, create, update, delete, auth, other), result (allowed or denied) and time range (last hour, 24 hours, 7 days, 30 days, all time). The filters are kept in the address, so a filtered view can be bookmarked or shared.
- It loads 50 events at a time; **Load older events** fetches the next 50. Only the table scrolls, so the filters stay in view.
- Select an event for its details.

![Audit log](../assets/screenshots/console-audit-light.png#only-light){ .shot }
![Audit log](../assets/screenshots/console-audit-dark.png#only-dark){ .shot }

## Settings

The server's version, the latest releases of the server, `ss` and the plugin, the update check, and the password rules. See [Versions and updates](updates.md) and [Password rules](users-and-roles.md#password-rules).

![Settings](../assets/screenshots/console-settings-light.png#only-light){ .shot }
![Settings](../assets/screenshots/console-settings-dark.png#only-dark){ .shot }

## Account

Your password, teams, engagements and devices, and **Add device** (a one-time code for `ss login`).

![Account](../assets/screenshots/console-account-light.png#only-light){ .shot }
![Account](../assets/screenshots/console-account-dark.png#only-dark){ .shot }

## Help → Docs

Opens this documentation at `/docs/` in a new tab, served by the server itself. Every signed-in user can open it; someone who isn't signed in goes to the sign-in page first.
