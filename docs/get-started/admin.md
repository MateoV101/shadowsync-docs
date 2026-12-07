# Admin quickstart

From an empty host to a team that can work. You need a Linux host with Docker and Docker Compose, reachable by the operators (ideally over a VPN). See [Requirements and ports](requirements.md).

## 1. Deploy the server

```bash
git clone https://github.com/MateoV101/shadowsync-server
cd shadowsync-server
git checkout v1.0.0
cp deploy/.env.example deploy/.env
(umask 077; openssl rand -base64 32 > deploy/master.key)
sudo chown 65532:65532 deploy/master.key
sudo chmod 0400 deploy/master.key
```

The `chown` lets the server, which runs as user 65532, read the key. Set the passwords, `SS_HOSTS` and the bind addresses in `deploy/.env`, then:

```bash
docker compose -f deploy/docker-compose.yml up -d --build
docker compose -f deploy/docker-compose.yml logs ss     # shows the setup code
```

Back up `deploy/master.key` somewhere else now: it encrypts every stored file. Full details: [Deploy the server](../admin/deploy.md).

## 2. Create the first admin

Open `https://<host>:8445`, enter the setup code from the log, and choose your username and password. See [First admin](../admin/first-admin.md). The console then offers a guided tour on sample data; **Take the tour** in the sidebar replays it.

## 3. Add users

**Users → New user**, one per person. Each gets a temporary password, shown once; hand it over by a channel you trust. They choose their own at their first sign-in. See [Users, roles and teams](../admin/users-and-roles.md).

## 4. Create the first engagement

**Engagements → New engagement** (or `ss eng create acme`). You become its owner. Add the team on its page (**Add member**: operator or viewer), or attach a team. See [Engagements](../admin/engagements.md).

## 5. Get operators onto their machines

Each machine needs a one-time device code. Operators make their own under **Account → Devices → Add device** after their first sign-in, or you make one for them on their user page. Codes expire after 15 minutes by default. See [Devices and enrollment](../admin/devices.md).

Send each operator:

- the console address and their temporary password;
- a link to the [operator quickstart](operator.md).

## Then

- Schedule [backups](../admin/backups.md) of Postgres, and keep the master key apart from them.
- Go through the [security checklist](../admin/security-checklist.md).
- Watch **Settings** in the console for new releases ([Versions and updates](../admin/updates.md)).
