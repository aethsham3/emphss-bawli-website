# EMPHSS Bawli — Backend

Typed server actions + database schema for the full-stack version of the
EMPHSS Bawli website (the static GitHub Pages build in `../index.html` sends
enquiries through WhatsApp and loads notices from `../notices.json`).

- `server/src/actions.ts` — all actions:
  - `listNotices` (public) — published notices, pinned first
  - `submitEnquiry` (public) — save admission enquiry; consent required,
    honeypot field, rate-limit 3 per phone / 10 minutes, returns a reference
  - `getSettings` (public) — admissions session year (office record only;
    the public site shows only "Admissions Open")
  - `updateAdmissionsYear` (owner-only)
  - `adminData` (owner-only) — all enquiries, newest first
  - `updateEnquiryStatus` (owner-only) — new / contacted / done
  - `deleteEnquiry` (owner-only)
  - `addNotice` / `deleteNotice` (owner-only)
- `server/src/schema.ts` — Drizzle schema: `enquiries`, `notices`, `settings`
- `drizzle/*.sql` — SQL migrations, in order

These actions run on the Muse spaces runtime (`@hatch/space-sdk`: typed
actions, SQLite database, verified owner identity via `ctx.viewer.isOwner`).
To run them elsewhere, re-implement the same action contracts against your
own API/database and keep the owner checks server-side.
