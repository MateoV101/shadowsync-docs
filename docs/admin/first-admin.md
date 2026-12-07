# First admin

## Create the first admin

Open `https://<host>:8445`. Until an admin exists, the console shows **Set up ShadowSync**: enter the setup code from the server log (also in `/data/setup-code`), then choose your username and password.

The setup code is used once. A new one is printed on every restart until setup is done, so whoever reaches the port first can't take the server without it.

![Console sign-in](../assets/screenshots/console-login-light.png#only-light){ .shot }
![Console sign-in](../assets/screenshots/console-login-dark.png#only-dark){ .shot }

## Add users

Under **Users → New user**, create one user per person. Each gets a temporary password, shown once, which they must replace at their first sign-in.

![Users page](../assets/screenshots/console-users-light.png#only-light){ .shot }
![Users page](../assets/screenshots/console-users-dark.png#only-dark){ .shot }

A new user has no access yet. Give access per engagement (**Engagements → an engagement → Add member**) or through a team. See [Users, roles and teams](../admin/users-and-roles.md).

## Create an engagement

Anyone can create one, and becomes its **owner**: in the console (**Engagements → New engagement**) or with `ss eng create acme`. The owner adds the team (more in [Engagements](engagements.md)):

```bash
ss eng user add bob --role operator
ss eng user add carol --role viewer
```

## Give each person a device code

Each machine that runs `ss` needs a one-time **device code**. The person creates it themselves under **Account → Devices → Add device**, or an admin creates one for them on their user page. The console shows the exact command to run:

```bash
ss login ss.example.com ssc_...
```

A code enrolls one machine and expires after 15 minutes (or up to 24 hours, if chosen). Then send them the [operator quickstart](../get-started/operator.md).

## Locked out?

An admin can reset anyone's password from their user page. If no admin can sign in, run this inside the server container:

```bash
docker compose -f deploy/docker-compose.yml exec ss /ss-server reset-password --user admin
```

It prints a temporary password, and the user's sessions end. If setup was never completed, it prints a fresh setup code instead.
