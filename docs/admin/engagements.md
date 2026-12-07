# Engagements

## Create one

Anyone can create an engagement, and becomes its **owner**:

- in the console: **Engagements → New engagement**;
- or `ss eng create acme`, which also sets up its folder on this machine.

The owner's first `ss open` (or `ss eng create`) writes `README.md` and the `engagement/` documents from templates. See [The vault](../guide/vault.md#the-owners-scaffold).

## Members and teams

On the engagement's page in the console, **Add member** puts a user on it as operator, viewer or owner, and **Attach team** gives everyone in a team operator or viewer. From the command line (`--eng` defaults to the vault you're in):

```bash
ss eng user add bob --role operator     # operator | viewer | owner
ss eng user remove bob                  # asks first; --yes in scripts
ss eng team add red --role viewer       # operator | viewer
ss eng team remove red
ss eng members
ss eng list                             # engagements you can see
```

Owners manage their own engagements; admins manage all of them. To hand an engagement over, make another member owner (**Change owner** in the console). The last owner can't be removed. Roles are explained in [Users, roles and teams](users-and-roles.md).

![An engagement](../assets/screenshots/console-engagement-light.png#only-light){ .shot }
![An engagement](../assets/screenshots/console-engagement-dark.png#only-dark){ .shot }

## Archive

When an engagement is finished, an admin can archive it (console, or `ss eng archive acme`, which asks you to type the engagement's id; `--yes` in scripts). Archiving:

1. **Freezes it.** Every request from members gets "engagement acme was archived on <date>; ask an admin to restore it". `ss sync` stops with that message and leaves local vaults untouched.
2. **Packs** every current file into one zip with a manifest, encrypted with the engagement key.
3. **Verifies** the stored zip by reading it back and checking every file's hash, before deleting anything.
4. **Deletes** the engagement's individual files from storage. The file records stay, for metrics and restore checks.

Any failure before step 4 returns the engagement to active with nothing deleted. A crash during archive or restore is repaired at the next start.

```bash
ss eng archive acme                  # admin
ss eng export acme -o acme.zip       # admin; active or archived engagements (-o, --output)
ss eng restore acme                  # admin
```

**Restore** verifies the archive, re-creates every file, checks them, then makes the engagement writable again and deletes the archive. **Export** downloads a zip of the current files and the engagement's broadcasts; exports are kept for an hour or until downloaded. All three run as background jobs, so big engagements aren't cut off by timeouts.

The console's Overview suggests archiving an engagement with no writes for 30 days.
