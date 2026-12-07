# Your account and devices

Everyone with a ShadowSync account can sign in to the web console at `https://<server>:8445`. Admins see everything ([console tour](../admin/console.md)); this page is what everyone else sees.

## Signing in

Your admin creates your account and gives you a temporary password. At your first sign-in you choose your own, following the password rules your admin set (at least 12 characters unless they changed it). The console remembers your username in this browser, so next time only the password is asked; it never stores the password.

Sessions end after 30 minutes without activity, and after 12 hours in any case. Changing your password signs you out everywhere.

At your first sign-in the console offers a short tour of your engagements, an engagement's team activity, linking a machine with `ss login` and `ss open`, your account and the docs. **Start guided tour** begins it; **Maybe later** asks again next time you sign in, unless you tick **Don't show this again**. The tour shows sample data, under a **Sample data — tour in progress** banner; your real engagements and devices come back as soon as you finish or end it. **Take the tour**, just above your name at the bottom of the sidebar, opens the welcome again so you can replay the tour whenever you like.

## What you see

| Menu | What it shows |
|---|---|
| **Engagements** | the engagements you're on, with their size and last write. **New engagement** creates one, and you become its owner. |
| **Devices** | your machines, and the device codes you created that haven't been used yet. **Add device** makes a new code. |
| **Help → Docs** | this documentation, in a new tab |
| **Account** (your name, bottom left) | your account information, password, teams, engagements and devices |

![What a member sees: their engagements](../assets/screenshots/console-member-light.png#only-light){ .shot }
![What a member sees: their engagements](../assets/screenshots/console-member-dark.png#only-dark){ .shot }

An engagement's page shows its files, storage, members and teams, and its latest [team broadcasts](broadcasts.md). Owners can add and remove members and change roles there; others can only look.

## Add a machine

1. **Account → Devices → Add device** (or **Devices → Add device**).
2. Name the device and choose how long the code is valid (15 minutes by default, at most 24 hours).
3. Run the command the console shows on the new machine:

    ```bash
    ss login ss.example.com ssc_...
    ```

![A member's devices](../assets/screenshots/console-member-devices-light.png#only-light){ .shot }
![A member's devices](../assets/screenshots/console-member-devices-dark.png#only-dark){ .shot }

The code works once, for one machine. Until it's used it's listed under pending codes. Afterwards the machine renews its own certificate; you don't need a new code unless it was offline for more than 120 days or an admin revoked it.

## A lost or retired machine

Ask an admin to revoke it. It's cut off at once, including connections already open. Members can't revoke devices themselves.

## Docs

**Help → Docs** opens these pages at `https://<server>:8445/docs/`, served by your own server, so they match its version. You need to be signed in: following a docs link while signed out takes you to the sign-in page first, then to the page.
