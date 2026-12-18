# D-Klothes

**Decide together what to keep, let go, or offer to friends.**

D-Klothes is a private, invite-only web app for a small group of friends (5 to 20 people)
sorting out their wardrobes. You photograph a piece of clothing, your friends tell you
*Keep it* or *Give it away*, and whether they would like it, and you decide. Nothing happens automatically: a vote is
advice, the app never disposes of or transfers anything, and you arrange any hand-over
yourself.

<p align="center">
  <img src="docs/review.png" width="250" alt="Review screen: a photo of a polka dot dress dragged to the right, stamped Keep it, above the Give it away and Keep it buttons">
  <img src="docs/collection.png" width="250" alt="Collection of the Flatmates group: twelve clothing photos in a grid, each with its Keep it, Give it away and I want it counts">
  <img src="docs/item.png" width="250" alt="A member's own denim jacket: 3 Keep it, 0 Give it away, 3 I want it, and the names of the three friends who want it">
</p>

<p align="center">
  <sub>Swipe to give your advice · the group's collection with everyone's counts · your own photo, with who would like to have it</sub>
</p>

👉 **Open the app: [purgator.github.io/D-Klothes](https://purgator.github.io/D-Klothes/)**

Installable on iPhone and Android as a web app. French and English, chosen from your device
and switchable at any time. The welcome page at
[purgator.github.io/D-Klothes/welcome](https://purgator.github.io/D-Klothes/welcome) explains
the app in both languages and is the link to share with friends.

## Installing on your phone

D-Klothes is not in an app store: it installs straight from the browser, in three taps, and then
opens like any other app. You need an invitation link from a friend to join their group.

**iPhone or iPad (Safari)**

1. Open <https://purgator.github.io/D-Klothes/> in Safari (other browsers cannot install it on iOS).
2. Tap the **Share** button at the bottom (the square with an arrow pointing up).
3. Scroll down, tap **Add to Home Screen**, then **Add**.

**Android (Chrome)**

1. Open <https://purgator.github.io/D-Klothes/> in Chrome.
2. Tap the **⋮** menu in the top-right corner.
3. Tap **Install app** (or **Add to Home screen**), then confirm.

**Computer (Chrome or Edge)**

1. Open <https://purgator.github.io/D-Klothes/>.
2. Click the small **install** icon at the right end of the address bar.
3. Confirm: the app opens in its own window.

Nothing to install if you prefer: the site works the same in the browser. Sign in with your email
address; you receive a link to click, there is no password.

## Features

- **Sign in by email link.** No password. You pick a display name once.
- **Groups you control.** Create a group, invite friends with single-use links that expire
  after 24 hours, and approve or decline each request yourself. Choose whether every member
  or only you can add photos. Transfer ownership or delete the group whenever you want.
- **Photos, not metadata.** Each photo is downscaled and recompressed in your browser (2 MiB
  max) and its EXIF data (location, device, date) is removed before upload. The server checks
  again and refuses anything that still carries metadata.
- **One vote per person per item, changeable.** Keep it or Give it away; giving away comes with
  a second question, I want it or No thanks. Everyone sees the counts; nobody sees who voted
  Keep it or Give it away. Only the uploader sees who is interested.
- **Live feed.** Votes and new photos show up in open sessions without reloading.
- **Two-year retention.** Every photo shows the date it will be deleted. Uploaders get an
  in-app notice 30 days before. Delete sooner whenever you like.
- **Review first.** A group opens on the photos you have not given your advice on yet, one
  card at a time: drag right for Keep it, left for Give it away, then answer I want it or No
  thanks (buttons and arrow keys work too), with undo. An optional fast mode, on the account
  page, settles it in one gesture: left gives away with No thanks, up gives away with I want it. The full collection, with counts and everyone's photos, is one
  tap away.
- **Notifications.** A bell with an unread badge, updated live, and a page with history: someone
  asks to join your group, your request is answered, a friend joins or adds a photo, someone wants
  one of yours. Several people wanting the same item, or several photos added in a row by the
  same friend, show as one line. Owners also see "N requests waiting" on the home page and the
  group page, and the group settings keep a history of approved and declined requests.
- **Quiet when you want.** Choose on the account page which kinds of notification you receive,
  mute a single group from its settings, and turn the haptic feedback off per device. Withdrawing
  an "I want it" settles the uploader's notification by itself.
- **Your data stays yours.** Export everything (profile, memberships, votes, photos) as a ZIP,
  or delete your account entirely.

| | |
|---|---|
| <img src="docs/notifications.png" width="300" alt="Notifications page: four unread lines (three friends want a jacket, a request to join, two new photos) above the history"> | <img src="docs/account.png" width="300" alt="Account page: the free plan with its limits and current usage, data export, account deletion and sign out"> |
| Notifications, grouped: three friends wanting the same jacket are one line. | The account page: your plan and usage, your data, your way out. |

The screenshots show fictional people and drawn clothes. `scripts/screenshots.mjs` regenerates
them from the real interface (see *Checks*).

## Free and premium accounts

This deployment is meant for the maintainer's own friends, so every new account is **free** with
strict limits, and the maintainer grants **premium** by hand. Anyone else is welcome to run their
own copy with their own Supabase project (see *Deploying*).

| Limit | Free | Premium |
| --- | --- | --- |
| Groups you own | 1 | 20 |
| Members per group you own (owner included) | 5 | 50 |
| Photos you upload | 10 | 500 |
| Active invitation links per group | 3 | 50 |

Limits are enforced in the database (RPCs and triggers), not in the interface, so a modified
frontend cannot bypass them. The tier column cannot be changed by any client call. To grant or
revoke premium, run this as the database administrator (Supabase Studio → SQL editor, or `psql`
with the service role):

```sql
select public.set_account_tier('friend@example.com', 'premium', 'optional note');
select public.set_account_tier('friend@example.com', 'free');
```

The account page shows each user their plan, limits and current usage. To change the limits,
add a migration that redefines `public.tier_limit()` and update this table.

## Privacy

Photos and votes are visible only to approved members of the same group, enforced by database
policies and private storage, not just by the interface. There is no analytics and no tracking.
Names, groups and votes are never stored in the browser; photos already viewed stay in the
browser's own HTTP cache so each device downloads them only once. See [AGENTS.md](AGENTS.md) for the full product and
security guide, including what still has to be verified before a public launch (privacy notice,
lawful basis, hosting terms).

## For developers

Vue 3 + TypeScript + Vite, Vue Router, vue-i18n, Tailwind CSS. Backend on Supabase: Auth,
PostgreSQL with row-level security, private Storage, Realtime and Edge Functions.

| Path | Purpose |
| --- | --- |
| `src/views/` | One component per route (sign-in, onboarding, groups, feed, upload, item, settings, invite, account) |
| `src/composables/` | Auth state, group feed with Realtime refetch, cached photo loading |
| `src/lib/` | Pure helpers: image preparation, retention, invitations, votes, error mapping |
| `src/i18n/locales/` | French (default) and English resources; a test keeps them in sync |
| `supabase/migrations/` | Schema, RLS policies, RPCs, Storage bucket and policies, retention cron |
| `supabase/functions/` | Edge Functions for privileged operations, plus an end-to-end smoke test |
| `supabase/tests/` | pgTAP tests for vote constraints, invitation lifecycle, membership and ownership boundaries |
| `tests/` | Vitest unit tests |

### Run locally

Prerequisites: Node 22+, Docker, the Supabase CLI.

```bash
npm install
npx supabase start                # local Postgres, Auth, Storage, Realtime, Mailpit (emails at :54324)
cp .env.example .env.local        # paste the API URL and anon key printed by `supabase start`
printf 'RETENTION_CLEANUP_SECRET=local-secret\n' > supabase/functions/.env
npx supabase functions serve --env-file supabase/functions/.env
npm run dev
```

Then open <http://localhost:5173>. Magic-link emails land in Mailpit at <http://127.0.0.1:54324>:
open the message and click its link. To play two friends, use a second browser profile or a
private window so each has its own session.

#### On Windows without Docker Desktop

Docker Engine inside WSL2 works and needs no Windows admin rights. In the Ubuntu distro, once:

```bash
wsl -u root -- bash -c "apt-get update && apt-get install -y docker.io && systemctl enable --now docker"
wsl -u root -- bash -c "curl -fsSL -o /tmp/supabase.deb https://github.com/supabase/cli/releases/latest/download/supabase_linux_amd64.deb; dpkg -i /tmp/supabase.deb"
```

Then run the Supabase commands from the repo path under `/mnt/c` (the first start downloads
about 2 GB of images), and the frontend from Windows as usual:

```bash
wsl -u root -- bash -c "cd /mnt/c/dev/Perso/D-Klothes && supabase start -x studio,vector,logflare"
wsl -u root -- bash -c "cd /mnt/c/dev/Perso/D-Klothes && supabase functions serve --env-file supabase/functions/.env"
npm run dev
```

The ports (54321 API, 54322 Postgres, 54324 Mailpit) are reachable from Windows at
`127.0.0.1`. Stop everything with `supabase stop` the same way. If the `.deb` name has changed,
pick the `linux_amd64.deb` asset from the latest release on GitHub.

### Checks

```bash
npm run check        # vue-tsc typecheck + vitest + production build
npm run db:test      # pgTAP tests against the local stack
npm run db:smoke     # end-to-end Edge Function checks (functions must be served)
npm run db:types     # regenerate src/types/database.gen.ts after a migration
```

The README screenshots in `docs/` come from `node scripts/screenshots.mjs`. It starts its own
dev server and drives the real interface in headless Chrome at a phone size, with fictional
data answered by the script itself: no Supabase project, no account, no `.env` file is used.
Puppeteer is not a dependency of the project; the comment at the top of the script says how to
provide it. `docs/` is not part of the build output.

`.github/workflows/pages.yml` runs the frontend checks and deploys `main` to GitHub Pages;
`.github/workflows/backend.yml` runs the pgTAP and smoke tests on a throwaway stack.

### Privileged operations (Edge Functions)

| Function | What it does |
| --- | --- |
| `register-photo` | After the client uploads to the path reserved by `open_photo_upload()`, verifies the reservation, membership, the group's upload policy, path ownership, size ≤ 2 MiB and the absence of EXIF/XMP/IPTC/COM segments, then inserts the item. Invalid uploads, and uploads beyond the account's photo limit, are deleted from Storage. |
| `delete-photo` | Uploader or group owner. Removes the Storage object, confirms it is gone, then deletes the record (votes cascade). |
| `delete-group` | Owner only, confirmed by typing the group name. Removes every object under the group prefix, then the group row. |
| `export-account` | ZIP archive with `account.json` (profile, memberships, requests, votes, item metadata) and the user's photo files. |
| `delete-account` | Requires a sign-in within the last 15 minutes and no owned groups. Removes photos via Storage, then the profile (cascades), then the Auth user. Idempotent. |
| `retention-cleanup` | Called every night by pg_cron with `x-cleanup-secret`. Deletes expired photos object-first; items whose object cannot be confirmed gone are retried next run. Also removes uploads opened more than an hour ago and never registered, and files with neither a record nor a reservation. |

Everything else (group creation, invitations, redemption, review, votes, ownership transfer,
aggregate counts) is a `security definer` RPC that checks `auth.uid()` explicitly.

### Deploying

1. Create a Supabase project, then `supabase link`, `supabase db push` and
   `supabase functions deploy`. Set the function secrets with `supabase secrets set`:

   | Name | Used by |
   | --- | --- |
   | `APP_ORIGIN` | CORS allow-origin of the deployed app |
   | `RETENTION_CLEANUP_SECRET` | shared secret checked by `retention-cleanup` |

2. In Supabase Auth, set the site URL and add `<origin>/<base>/auth/callback` to the redirect URLs.
   Do not run `supabase config push` blindly: the auth URLs in `config.toml` are the local ones.

   **Sign-in emails need a real sender.** Supabase's built-in mailer only writes to the
   project's own team members, a couple of times an hour, with its own template. Any SMTP
   account works; the simplest one that needs neither a domain nor a personal address is a
   mailbox created only for the app:

   1. Create a mailbox for the app (for example a new Gmail account), turn on two-step
      verification and create an *app password* for it.
   2. `cp .env.email.example .env.email` and fill it in (SMTP host, login, app password, the
      project ref and a Supabase access token). The file is git-ignored.
   3. `npm run email:configure -- --dry-run` to review, then `npm run email:configure`.

   The script sets the SMTP sender, the hourly email ceiling, and the branded template
   (`supabase/templates/magic_link.html`, subject in `supabase/config.toml`) for both the
   *Magic Link* and *Confirm signup* emails, through the Management API. Run it again after
   editing the template. With a domain of your own, point the same variables at a
   transactional provider (Resend, Brevo...) and set `SMTP_SENDER_EMAIL`. A mailbox provider
   caps daily sending and may suspend an account that looks automated: fine for a few groups
   of friends, not for a public launch.
3. Store the cleanup URL and secret in Vault so the cron job can call the function:

   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/retention-cleanup', 'retention_cleanup_url');
   select vault.create_secret('<RETENTION_CLEANUP_SECRET>', 'retention_cleanup_secret');
   ```

4. Set the repository variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` so the Pages
   workflow builds against the project. Until then the deployed site shows a "not configured"
   notice.

`VITE_SUPABASE_URL` also drives the Content Security Policy injected into `index.html` at build
time. Browsers ignore `frame-ancestors` in a meta tag, so set it (or `X-Frame-Options: DENY`) as an
HTTP header where the host allows it. Check the provider's current terms, limits, regions and
costs before relying on any plan; nothing here promises a free or compliant deployment.

### Security notes

- RLS is deny-by-default. Client writes are limited to the own profile, own vote deletion, item
  title edits by the uploader, group rename by the owner, and member removal. Everything else
  goes through RPCs or Edge Functions.
- Table and function privileges are a whitelist: the API roles hold only the columns and
  functions the app uses (a title, a group name, a mute flag, a read mark), so a hand-written
  request cannot rename an account, repoint a photo record or read someone else's plan note.
- Ownership changes hands by consent: the owner offers the group to a member, who accepts or
  declines; the owner can withdraw the offer in the meantime.
- An upload is reserved first: `open_photo_upload()` checks the upload right and the plan
  limit, counts the reservation against it (five in progress at most) and returns the one path
  Storage will accept, for 15 minutes. `register-photo` turns the reservation into the record.
  Once published, a file can only be deleted with its record, through `delete-photo`. The
  nightly cleanup removes reservations never completed and any file nothing points to.
- Known limit: with very few voters, totals can reveal who chose Keep or Let go.
- Realtime publishes only `group_feed_state`, a per-group version counter; clients refetch
  through RLS-protected queries.
- Photos are read from the authenticated Storage endpoint (stable address, session token in a
  header) and uploaded with a one-year `Cache-Control`, so the browser's HTTP cache serves them
  after the first download. Photos uploaded before 0.12.0 carry `max-age=0`: the browser keeps
  them too but revalidates each one (a bodyless `304`) once per app launch. No signed URLs.
- `delete-account` relies on `last_sign_in_at` for the recent-session rule; a magic-link
  re-sign-in refreshes it.
- The local Storage API returns HTTP 400 with the real status (403/404) in the JSON body; the
  app reads error codes, not HTTP statuses.

## License

[GNU General Public License v3.0 or later](LICENSE) (`GPL-3.0-or-later`)
