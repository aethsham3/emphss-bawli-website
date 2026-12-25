# EMPHSS Bawli Website

Fully animated 3D website for **English Medium Public Higher Secondary School,
Bawli Saaj, Thanamandi, Rajouri 185212** — Nursery to Class 12 (JKBOSE),
established 2002. Motto: *Education for Excellence*. Admissions Open.

Owner / Principal: **Ahtasham Bhatti** · School Incharge: **Khalid Latief** ·
Phone: **+91 97979 68278**

**Live:** https://aethsham3.github.io/emphss-bawli-website/

## What's inside

- **Home** — hero with a ~350-card glowing 3D field that assembles into
  stepwell (bawli) tiers on load and scatters on scroll (canvas, depth-sorted,
  pointer parallax, particle constellations, orbital rings), kinetic
  headline, marquee ticker, holographic count-up stats.
- **About** — two campuses (Main: Classes 5–12; New: Nursery–Class 5),
  leadership, school at a glance, 2002 → 2027 silver-jubilee timeline.
- **Academics** — interactive stepwell stage selector (Nursery–5 / 6–10 /
  11–12), Nursery → Class 12 journey under JKBOSE, 100% result ring.
- **Facilities** — library of 2000+ books, six school buses, 25 teachers, and more.
- **Gallery** — real campus photographs with a full-screen lightbox.
- **Notices** — notice board loaded from `notices.json` (see below).
- **Admissions** — enquiry form (student, class, parent, mobile, consent,
  honeypot) that opens WhatsApp with the enquiry pre-filled for the school
  office, with a reference number.
- **Contact** — address, phone, hours, campuses.
- **Footer** — glowing cards floating continuously in waves (leher).

Design rationale and the three-direction comparison: see `DESIGN_NOTES.md`.
Data sources and fact provenance: see `DATA-PLAN.md`.

## Hosting (GitHub Pages)

This repo is ready for GitHub Pages: `index.html` at the root is a complete
static build (no build step). Enable Pages on the `main` branch, root folder:

**Settings → Pages → Build and deployment → Deploy from a branch → `main` / (root)**

Live URL: https://aethsham3.github.io/emphss-bawli-website/

## Publishing a notice

Edit `notices.json` in this repo and commit. Each notice:

```json
[
  {
    "title": "Admissions Open",
    "body": "Nursery to Class 12 admissions are open. Call +91 97979 68278.",
    "pinned": true,
    "date": "2026-12-25"
  }
]
```

Pinned notices show first; the site has All/Pinned filters and search.
An empty list `[]` shows the friendly "No notices published yet" state.

## Full-stack source + backend

- `fullstack-source/` — the original React 19 + TypeScript + Tailwind CSS v4
  client (`client/src/App.tsx`, `theme.css`, `api.ts`, `main.tsx`) and server
  actions. This is the version with the owner-only School office admin
  (enquiries saved to a database, notice publishing, admissions-year setting).
- `backend/` — typed server actions (`server/src/actions.ts`), database schema
  (`server/src/schema.ts`) and Drizzle SQL migrations (`drizzle/`).

The backend actions rely on the Muse spaces runtime (`@hatch/space-sdk`) for
the database and owner identity. To host the full-stack version outside Muse,
re-implement the actions in `backend/server/src/actions.ts` against your own
API/database and point `fullstack-source/client/src/api.ts` at it. The static
`index.html` needs none of that — the enquiry form goes through WhatsApp.

### Backend actions

| Action | Who | Purpose |
| --- | --- | --- |
| `listNotices` | public | Published notices, pinned first |
| `submitEnquiry` | public | Save an admission enquiry (consent required, honeypot + rate-limit, returns a reference) |
| `getSettings` | public | Admissions session year (office record) |
| `updateAdmissionsYear` | owner | Change the admissions session year |
| `adminData` | owner | All enquiries (empty for non-owners) |
| `updateEnquiryStatus` | owner | Mark enquiry new/contacted/done |
| `deleteEnquiry` | owner | Delete an enquiry |
| `addNotice` | owner | Publish a notice |
| `deleteNotice` | owner | Delete a notice |

## Tech (static build)

- Plain HTML/CSS/JavaScript in `index.html` — no build step, no CDN frameworks
- Fonts: Archivo + Spline Sans Mono (Google Fonts)
- Canvas 2.5D card field (350 cards desktop / 170 mid / 90 mobile),
  footer wave canvas, IntersectionObserver reveals, count-up stats,
  magnetic buttons, 3D tilt + cursor spotlight
- `prefers-reduced-motion` respected; low-end devices get a static field

## Facts policy

Only owner-confirmed school facts are published (600+ students, 25 teachers,
six buses, library 2000+ books, 100% board results, Mon–Sat 8 AM–3 PM).
Old poster numbers (650+ students / 18 teachers) are intentionally not used.
Public copy says only "Admissions Open" — no year.
