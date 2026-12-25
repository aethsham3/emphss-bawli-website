# Data Plan

## Context provenance
- Parent handoff confirmed facts ONLY: English Medium Public Higher Secondary School, Bawli Saaj, Thanamandi, Rajouri 185212; Owner/Principal Ahtasham Bhatti; School Incharge Khalid Latief; founded 2002; Nursery–Class 12; JKBOSE; 600+ students; 25 teachers; Mon–Sat 8 AM–3 PM; two campuses Main 5–12 / New Nursery–5; six buses; 100% board results; library 2000+ books; motto Education for Excellence; Admissions Open 2026–27; phone +91 97979 68278; emphss.netlify.app. Do NOT use 650+ students, 18 teachers, or unverified facilities (no CCTV/WiFi/playground).
- Design direction from handoff: deep-space #070818, indigo #1b23d8, periwinkle #8f99ff, yellow #ffe04a, pink #ff8dbd, Archivo + Spline Sans Mono, ~350 glowing 3D cards assembled first then scroll-scatter, parallax, count-up stats.
- User verbatim (Hindi): pull school details/images from online sources, complete fully animated 3D website, research online how to make design better / which animations make it ultra-modern unique, apply best, full detail with backend.

## Tested sources
### emphss.netlify.app (school's own live site)
**Used by**: build-time gallery/hero photos copied into client/src/assets (owned bytes), fact cross-check
**Test command**: `curl -sL --max-time 20 https://emphss.netlify.app | head -c 6000` + grep img srcs
**Sample output**: Title 'English Medium Public Higher Secondary School (EMPHSS), Bawli Saaj — Admissions Open 2026–27'; meta confirms Nursery–12, JKBOSE, 2002, 600+ students, 25 teachers, library 2000+, six buses, +91 97979 68278. Images found: assets/building-wide2.jpg, assets/building-wide.jpg, assets/building-closeup.jpg, assets/banner.jpg
**Processing**: download those 4 real school photos, verify with gm identify, import from assets. No remote URLs rendered.

## Web-search sources
### Ultra-modern animation ideas
**Delivered by**: client animation system (no runtime fetch)
**Checked with**: browser.search 'ultra modern school website animation ideas scroll scatter 3D cards parallax 2025' — results: enrichr.dev scroll-driven effects, motionlab.one/scroll (scatter-to-grid flip, 3D flip reveal, parallax depth layers), k2-web motion lab (magnetic button, 3D tilt card, infinite marquee, number counter, spotlight cards, stagger reveal), yankee-solutions effects (scroll-reveal text word-by-word, cursor spotlight, 3D tilt). Applied best: assembled→scroll-scatter 3D card field (canvas), word-by-word scroll text reveal, magnetic buttons, marquee ticker, tilt+glare+spotlight cards, count-up stats, parallax layers, scroll progress bar, stagger reveals, circular spinning badge.

## Long-term data behavior
- **Refresh policy**: none; static confirmed facts + user-submitted enquiries/notices in DB.
- **Growth**: enquiries and notices append; admin can delete/mark enquiries, add/delete notices (owner-only writes for notices/admin list; public can submit enquiry + read notices).
- **Ordering**: notices newest first; enquiries newest first.
- **Time semantics**: created_at instants rendered viewer-local (Asia/Kolkata audience).

## Rejected approaches
- **Tried**: remote hotlinking school photos
  **Why rejected**: own the bytes in assets instead.
- **Tried**: three.js heavy scene
  **Why rejected**: canvas 2.5D card field (~350 cards, depth-sorted, glow) gives the assembled→scatter effect at far lower cost on weak phones; particle count auto-reduces on small screens / low hardwareConcurrency, respects prefers-reduced-motion.

## Update 2026-12-25 (final build)
- Additional public research (browser.search) on 2025 web design/animation trends; URLs copied verbatim into DESIGN_NOTES.md (devya.dev, artrevo.net, maztechdesigns.co.uk, nathatype.com, elevortech.com, hlabs.co.uk, ui.tsbpartners.mn, motion-reference.withinreasons.com, k2-web.com, armgit.com). Three design directions compared honestly in DESIGN_NOTES.md — no direct chats with ChatGPT/Gemini took place; best combination built.
- IMPORTANT: assets/banner.jpg contained WRONG poster numbers (650+ Students, 18 Teachers, Commerce stream) baked into the image. It was deleted and is not rendered anywhere. Gallery/hero use only building-closeup.jpg, building-wide.jpg, building-wide2.jpg (real school photos from emphss.netlify.app, owned bytes).
- README.md added with setup + backend action table, ready for a NEW GitHub repo push by the parent agent.
- Correction/addition: real Claude/ChatGPT/Gemini consultation results were supplied by the parent agent and applied as the best combination (Claude stepwell tiers + ChatGPT universe rings/constellations/holographic stats + Gemini stage clusters/timeline/result ring). Stepwell is a design motif only, not a town-etymology claim. See DESIGN_NOTES.md.
- Round 2 consultation applied (Gemini color roles/filterable notices/reference/honeypot/rate-limit, Claude depth gauge/ripple/consent/editable admissions year, ChatGPT data-wall/asymmetric facilities/editorial gallery/yellow portal/SEO structured data). Admissions year stays user-confirmed 2026–27, editable by owner in School office. WhatsApp link derived from confirmed school number.
