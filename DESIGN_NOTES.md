# Design Notes — EMPHSS Bawli Website

## Process

The owner asked for a consultation/"fight" between Claude, ChatGPT and Gemini
design ideas, then the best applied. The three directions below are the real
consultation results supplied for this build, cross-checked against public web
research on modern website animation (sources at the end).

**Caveat:** the stepwell (bawli) is used purely as a design motif. Nothing on
the site claims it is the origin/etymology of the town name "Bawli".

## The three directions

### Claude — "The Bawli Steps" (most unique / local)
Build the site around a bawli (stepwell): ~350 glowing cards assemble into 3D
stepwell levels = Nursery to Class 12 stages, yellow light at the bottom,
camera descends level by level, stats ripple, cards flip into real photos,
regroup into a crest behind Apply, water-ripple cursor, 2002 timeline, 2027
silver jubilee, toppers constellation, only a few cards glow, mobile ~100 cards.

### ChatGPT — "Universe of Learning" (most premium)
Orbital rings, particle constellations, 3D typography hero, cards morphing
shapes (logo/globe/cap/book), holographic stats rings, miniature 3D campus,
magnetic buttons, cursor light, text scramble, yellow used selectively.

### Gemini — "Cards tell the story" (most practical)
Cards tell the school story in clusters (Nursery–5 / 6–10 / 11–12),
depth-of-field, magnetic repulsion, yellow only for high-signal moments,
glass rim-lit cards, 2002–present orbital timeline, stage selector, result
ring, faculty matrix, strong mobile fallback.

## Verdict and what was built (best combination)

Claude = most unique/local, ChatGPT = most premium, Gemini = most practical.
The final site combines all three:

- **Stepwell hero (Claude):** ~350 glowing cards assemble into concentric
  stepwell tiers (six levels, yellow light at the centre) on load and scatter
  on scroll; depth-sorted, pointer parallax, gentle float. Canvas 2.5D
  instead of WebGL for weak phones; counts auto-reduce (170 / 260 / 350);
  `prefers-reduced-motion` gets a static assembled field.
- **Universe layer (ChatGPT):** orbital rings with glowing planets around the
  hero photo, particle constellation lines between cards, morphing card
  shapes (rect/circle/triangle) with glyphs (A+, ★, Aa, 123…), holographic
  dashed rings over count-up stats, magnetic CTA buttons, cursor spotlight,
  shimmer kinetic headline, yellow used selectively.
- **Practical structure (Gemini):** interactive stage selector with clusters
  Nursery–5 / 6–10 / 11–12 lighting up stepwell levels, 2002 → today →
  2026–27 → 2027 silver-jubilee orbital timeline, 100% result ring,
  glass rim-lit tilt cards, calm readable sections, mobile bottom action bar.
- **Not built (honestly):** miniature 3D campus and toppers constellation
  (no verified topper data to show — inventing names would be wrong), faculty
  matrix (only two leaders are confirmed), text scramble and water-ripple
  cursor (kept out for parent readability/performance). Real campus photos
  are used instead of a 3D miniature.

## Animation inventory (all implemented)

1. Stepwell-tier 3D glowing card field: assemble → scroll-scatter (canvas)
2. Particle constellation lines + morphing shapes + glyphs
3. Orbital rings, spinning admissions badge, floating stat chips
4. Pointer parallax (card field) + hero photo parallax
5. Kinetic shimmer headline; word-by-word scroll-lit statement
6. Infinite marquee ticker (pauses on hover; off for reduced motion)
7. Magnetic CTA buttons (mouse only), 3D tilt + cursor spotlight cards
8. Holographic count-up stats; 100% result ring
9. Stage selector lighting stepwell levels; orbital journey timeline
10. Stagger scroll reveals, scroll progress bar, lightbox gallery
11. `prefers-reduced-motion` respected throughout

## Facts policy

Only owner-confirmed facts are shown: founded 2002; Nursery–Class 12; JKBOSE;
600+ students; 25 teachers; Mon–Sat 8 AM–3 PM; Main Campus Classes 5–12;
New Campus Nursery–Class 5; six buses; 100% board results; library 2000+
books; motto "Education for Excellence"; Admissions Open 2026–27;
phone +91 97979 68278; Owner/Principal Ahtasham Bhatti; School Incharge
Khalid Latief. The 2027 silver jubilee is simple arithmetic (2002 + 25).
Old poster numbers (650+ students, 18 teachers) and unverified facilities
(CCTV/WiFi/playground) are deliberately NOT used — the old banner photo
containing those numbers was removed from the assets.

## Research sources (public web)

- https://www.devya.dev/blogs/web-design-trends-2025
- https://artrevo.net/blog/web-design-trends-to-watch-in-2025
- https://www.maztechdesigns.co.uk/blog-web-design-trends-2025
- https://nathatype.com/web-animation-trends-in-2025-captivating-users-with-motion-design/
- https://elevortech.com/blog/website-design-trends-2025
- https://www.hlabs.co.uk/blogs/web-design-trends-to-watch-in-2025
- https://ui.tsbpartners.mn/guides/motion
- https://motion-reference.withinreasons.com/
- https://k2-web.com/motion-lab
- https://www.armgit.com/armgit/animation-handbook

Takeaways applied: immersive 3D + scroll-triggered storytelling are the top
2025 trends; animate transform/opacity only; honour reduced motion; mouse
effects (magnetic/tilt) must ignore touch; nothing loops forever except
marquee/background light; keep split text readable by screen readers.

## Round 2 consultation — applied

- **Gemini:** strict color roles (yellow = CTA/metrics only, pink = stream/
  campus tags, periwinkle = borders/labels), Archivo tight tracking, mono
  telemetry line in hero, instanced canvas cards with origin/scatter/seed,
  converge–hold–scatter scroll timeline, campus switcher, academics bands,
  filterable/searchable mono notice board, enquiry reference
  `EMPHSS-2026-XXXX`, honeypot + rate-limit (3 per phone / 10 min), mobile
  DPR cap 1.5, constrained mobile cards, no DOM-card spam / neon everywhere /
  heavy video.
- **Claude:** bawli stepwell concept, side depth gauge (Nursery → Class 12),
  ripple dividers, academics 5 levels, notices plain & fast, mobile bottom
  bar Call / WhatsApp / Enquire, device tiers (desktop 350 / mid 170 /
  mobile 90 / low-end static), backend consent + minimal child data,
  admissions year as an editable owner setting (kept at user-confirmed
  2026–27), 100% results labelled school-reported.
- **ChatGPT:** Universe of Possibilities, editorial typography, card families
  (rect/circle/triangle + glyphs), assembly–formation–scatter, stats
  data-wall with holographic rings, asymmetric facilities grid, editorial
  gallery wall with offsets, admissions yellow portal, notices timeline,
  cinematic footer wordmark, magnetic buttons, cursor spotlight, text-mask
  shimmer headline, mobile own art direction (~90 objects), SEO title/meta/
  Open Graph/JSON-LD School structured data, no stock photos, no fake
  achievements.
- **Owner emphasis:** ultra-modern, very 3D, unique — stronger glow
  (shadowBlur), bigger float amplitude, deeper parallax, denser
  constellations and more orbital rings, while the readability veil keeps
  hero text clear and mobile tiers keep weak phones fast.

- **Scratch redesign (owner decision):** the whole site was redesigned from
  scratch as a fresh original composition — floating pill navigation,
  cinematic centered hero with outline typography and a wide campus strip,
  editorial left-aligned section headings with rules, stats data-wall,
  numbered asymmetric facilities — keeping only the confirmed facts and the
  design system (deep-space/indigo/periwinkle/yellow/pink, Archivo + Spline
  Sans Mono, glowing floating cards everywhere including the footer wave).
  Public copy shows only "Admissions Open" with no year; the session year
  remains an owner-only admin setting for office records.
