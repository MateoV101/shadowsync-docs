# Users, roles and teams

## Roles

| Level | Role | Can |
|---|---|---|
| global | **admin** | everything: users, devices, teams, engagements, members, metrics, archive, restore and export |
| engagement | **owner** | whoever created it: scope and README, adding and removing users and teams on their engagement |
| engagement | **operator** | their own folder, every `facts/` page, and new `context/` notes |
| engagement | **viewer** | read only: no personal folder, nothing recorded, agents told they're read-only |

- Every person is one **user**: a console sign-in, devices for `ss`, and an admin flag.
- Only admins create users. A new user has a temporary password and no access; access is given per engagement or through a team.
- Anyone can create an engagement and becomes its owner. Ownership is handed over by making another member owner.
- A person's role in an engagement is their highest grant, direct or through a team. Teams grant operator or viewer, never owner. A blocked user never gets access through a team while blocked.
- The last owner of an engagement and the last admin who can sign in are protected.

## From the command line

`--eng` defaults to the vault you're in.

```bash
ss user create bob                         # admin: prints a temporary console password
ss user create dana --admin                # admin: a new admin
ss eng create acme                         # anyone: you become the owner
ss eng user add bob --role operator        # owner or admin (operator | viewer | owner)
ss eng user remove bob                     # asks first; --yes in scripts
ss eng members

ss team list                               # admin: teams and their members
ss team create red && ss team add red bob  # admin
ss team remove red bob                     # admin: take bob out of red
ss team delete red                         # admin: delete the team and the access it gave (asks first)
ss eng team add red --role viewer          # owner or admin: everyone in red gets viewer
ss eng team remove red
```

`rm` still works as a short name for `remove`.

The console has the same actions under **Engagements**, **Users** and **Teams**. **Teams → New team** creates one; a team's page adds and removes members, lists the engagements it's attached to (attach or detach a team on the engagement's page), and has **Delete team**, which removes every access the team grants but keeps direct memberships.

## Blocking and deleting someone

On a user's page, under **Danger zone**:

- **Block user** ends their sessions and cuts off every device and every team-given access at once. It's the first step after an incident or when someone leaves. Their files stay readable by the team.
- **Unblock** undoes it: sign-in with their current password, devices, team access and admin rights come back. Devices revoked one by one stay revoked, and device codes that were pending when you blocked them stay cancelled. If their password may have leaked, use **Reset password** while they're still blocked.
- **Delete user** is permanent and only offered for a blocked user. It removes their sign-in, devices, device codes, team memberships and engagement access. The audit log keeps their name so past events still say who did what, the name can't be given to a new user, and files they wrote stay in the engagements. Hand over any engagement they own first.

To cut off just one lost machine, revoke the device instead ([Devices](devices.md)).

## Password rules

**Settings → Passwords** sets what new console passwords need: a minimum length from 6 to 64 characters (12 by default; ShadowSync never allows fewer than 6), and a minimum number of uppercase letters, lowercase letters, digits and symbols (0 to 16 each). A password can never equal the username. The rules apply when someone chooses a password; existing passwords keep working until the next reset. Passwords can be at most 72 bytes, and the character minimums together can't exceed 64. Longer passwords protect better than character rules, so prefer raising the length.
