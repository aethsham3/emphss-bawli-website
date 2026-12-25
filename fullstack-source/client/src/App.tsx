// EMPHSS Bawli — fully animated 3D school website.
// Design: deep-space indigo field of ~350 glowing 3D cards that assemble on
// load and scatter on scroll, kinetic type, marquee, tilt/spotlight cards,
// magnetic CTAs, count-up stats, parallax. See DESIGN_NOTES.md.
import { useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import buildingWide from "./assets/building-wide.jpg";
import buildingWide2 from "./assets/building-wide2.jpg";
import buildingCloseup from "./assets/building-closeup.jpg";

const FIELDS = actionFields<typeof Actions>();

// The Muse shell scrolls an inner container, so track scroll from capture
// events on whatever element actually scrolls.
let trackedScrollTop = 0;
let trackedScrollMax = 0;
let scrollTrackerInstalled = false;
function ensureScrollTracker() {
  if (scrollTrackerInstalled) return;
  scrollTrackerInstalled = true;
  document.addEventListener("scroll", (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && t.scrollHeight > t.clientHeight) {
      trackedScrollTop = t.scrollTop;
      trackedScrollMax = t.scrollHeight - t.clientHeight;
    } else {
      const el = document.scrollingElement;
      if (el) {
        trackedScrollTop = el.scrollTop;
        trackedScrollMax = el.scrollHeight - el.clientHeight;
      }
    }
  }, { passive: true, capture: true });
}
function getScrollTop() {
  ensureScrollTracker();
  return Math.max(trackedScrollTop, document.scrollingElement?.scrollTop ?? 0, window.scrollY);
}
function getScrollMax() {
  ensureScrollTracker();
  const el = document.scrollingElement;
  const docMax = el ? el.scrollHeight - el.clientHeight : 0;
  return Math.max(trackedScrollMax, docMax);
}

type Notice = ApiResponse<typeof api, "listNotices">["notices"][number];
type Enquiry = ApiResponse<typeof api, "adminData">["enquiries"][number];

const PHONE_DISPLAY = "+91 97979 68278";
const PHONE_HREF = "tel:+919797968278";
const WHATSAPP_HREF = "https://wa.me/919797968278?text=Hello%20EMPHSS%20Bawli%2C%20I%20want%20admission%20information.";
const enquiryRef = (id: number) => `EMPHSS-2026-${String(id).padStart(4, "0")}`;
const ADDRESS = "Bawli Saaj, Thanamandi, Rajouri 185212";

const NAV = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Academics", "#academics"],
  ["Facilities", "#facilities"],
  ["Gallery", "#gallery"],
  ["Notices", "#notices"],
  ["Admissions", "#admissions"],
  ["Contact", "#contact"],
] as const;

const CLASS_OPTIONS = [
  "Nursery",
  ...Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`),
];

/* ---------------- icons (inline SVG, stroke) ---------------- */
function Svg({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}
const IconPhone = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></Svg>
);
const IconBook = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></Svg>
);
const IconBus = ({ className }: { className?: string }) => (
  <Svg className={className}><rect x="4" y="3" width="16" height="14" rx="2" /><path d="M4 11h16" /><path d="M8 21v-4M16 21v-4" /><circle cx="8" cy="14.5" r=".6" fill="currentColor" /><circle cx="16" cy="14.5" r=".6" fill="currentColor" /></Svg>
);
const IconUsers = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>
);
const IconClock = ({ className }: { className?: string }) => (
  <Svg className={className}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
);
const IconPin = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></Svg>
);
const IconGrad = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 4 22 9 12 14 2 9z" /><path d="M6 11.2V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.8" /><path d="M22 9v6" /></Svg>
);
const IconTrophy = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 5H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 5h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4" /><path d="M12 14v4M8.5 21h7M12 18v3" /></Svg>
);
const IconBuilding = ({ className }: { className?: string }) => (
  <Svg className={className}><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3" /></Svg>
);
const IconSpark = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" /></Svg>
);
const IconArrow = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
);
const IconCheck = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M20 6 9 17l-5-5" /></Svg>
);
const IconMenu = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
);
const IconX = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M18 6 6 18M6 6l12 12" /></Svg>
);
const IconChevronL = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="m15 6-6 6 6 6" /></Svg>
);
const IconChevronR = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="m9 6 6 6-6 6" /></Svg>
);
const IconTrash = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></Svg>
);
const IconBell = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></Svg>
);
const IconShield = ({ className }: { className?: string }) => (
  <Svg className={className}><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><path d="m9 12 2 2 4-4" /></Svg>
);
const IconCalendar = ({ className }: { className?: string }) => (
  <Svg className={className}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>
);

/* ---------------- motion helpers ---------------- */
function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }),
      { threshold: 0.08, rootMargin: "0px 0px 10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function CountUp({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const final = `${value.toLocaleString("en-IN")}${suffix}`;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = final; return; }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1600);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(value * eased).toLocaleString("en-IN")}${suffix}`;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, suffix]);
  return (
    <span>
      <span ref={ref} aria-label={`${value.toLocaleString("en-IN")}${suffix} ${label}`}>0{suffix}</span>
    </span>
  );
}

function Magnetic({ href, className = "", children, ariaLabel }: { href: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.28;
    const y = (e.clientY - r.top - r.height / 2) * 0.38;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = ""; };
  return (
    <a ref={ref} href={href} aria-label={ariaLabel} onPointerMove={onMove} onPointerLeave={onLeave}
      className={`inline-flex items-center justify-center gap-2 transition-transform duration-300 ease-out will-change-transform ${className}`}>
      {children}
    </a>
  );
}

function tiltHandlers(strength = 9) {
  return {
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      if (e.pointerType === "mouse") {
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * strength}deg) rotateY(${(px - 0.5) * strength}deg) translateY(-3px)`;
      }
    },
    onPointerLeave: (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.transform = ""; },
  };
}

function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(0);
  const words = text.split(" ");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.55)));
      setLit(Math.round(p * words.length));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => { document.removeEventListener("scroll", onScroll, { capture: true }); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [words.length]);
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className={`word ${i < lit ? "lit" : ""}`}>{w}{i < words.length - 1 ? " " : ""}</span>
      ))}
    </p>
  );
}

function SectionHeading({ index, title, sub }: { index: string; title: ReactNode; sub?: string }) {
  return (
    <Reveal>
      <div className="flex items-center gap-4">
        <p className="shrink-0 font-mono text-xs font-bold tracking-[0.3em] text-[var(--peri)]">{index}</p>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[var(--peri)] via-[rgba(255,141,189,0.6)] to-transparent" />
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-[var(--yellow)] shadow-[0_0_12px_rgba(255,224,74,0.9)]" />
      </div>
      <h2 className="mt-5 max-w-3xl text-4xl font-black leading-[1.02] tracking-tight text-balance sm:text-5xl lg:text-6xl">{title}</h2>
      {sub && <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--dim)] sm:text-lg">{sub}</p>}
    </Reveal>
  );
}

/* ---------------- 3D glowing card field (canvas) ----------------
   Owner direction (2026-12-25, phone check): the cards must be UNMISSABLE on
   mobile — they start assembled together as one glowing stepwell cluster,
   on scroll they open ek-dam (all at once, outward burst) and then keep
   floating/glowing continuously with parallax. Earlier version failed on
   phones: only 90 small dim cards, behind a dark veil, scatter flew them
   off-screen, and low-tier phones got a frozen still. Now: ~300 cards even
   on mobile, bigger/brighter, drawn from pre-rendered glow sprites (cheap —
   no per-frame shadowBlur), above the veil, opening within the first
   ~500px of scroll to a wide floating field that stays in view. */
type FieldCard = {
  ax: number; ay: number; ox: number; oy: number;
  w: number; z: number; rot: number; rotDir: number;
  color: string; alpha: number; phase: number; speed: number; glyph: string;
  circle: boolean; seed: number;
};
const PALETTE = ["#a5adff", "#4d57ff", "#ffe04a", "#ff8dbd", "#7d88ff", "#e3e6ff"];
const GLYPHS = ["A+", "★", "Aa", "123", "∑", "✎", "π", "ABC"];

/* Pre-rendered glowing card sprite: glow baked in once, then drawImage is
   fast enough for ~350 cards on a phone. Sprite 160x116, card 104x71. */
const spriteCache = new Map<string, HTMLCanvasElement>();
function glowSprite(color: string): HTMLCanvasElement {
  const cached = spriteCache.get(color);
  if (cached) return cached;
  const c = document.createElement("canvas");
  c.width = 160; c.height = 116;
  const g = c.getContext("2d");
  if (g) {
    const x = 28, y = 22, w = 104, h = 71, r = 15;
    const rr = (rx: number, ry: number, rw: number, rh: number, rad: number) => {
      g.beginPath();
      g.moveTo(rx + rad, ry);
      g.arcTo(rx + rw, ry, rx + rw, ry + rh, rad);
      g.arcTo(rx + rw, ry + rh, rx, ry + rh, rad);
      g.arcTo(rx, ry + rh, rx, ry, rad);
      g.arcTo(rx, ry, rx + rw, ry, rad);
      g.closePath();
    };
    g.shadowColor = color;
    g.shadowBlur = 26;
    g.fillStyle = color;
    rr(x, y, w, h, r); g.fill();
    g.shadowBlur = 0;
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.42, "rgba(255,255,255,0.08)");
    grad.addColorStop(1, "rgba(7,8,24,0.28)");
    g.fillStyle = grad;
    rr(x, y, w, h, r); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.65)";
    g.lineWidth = 2.5;
    rr(x + 2, y + 2, w - 4, h - 4, r - 2); g.stroke();
  }
  spriteCache.set(color, c);
  return c;
}
function drawGlowCard(
  ctx: CanvasRenderingContext2D, color: string,
  x: number, y: number, cw: number, rot: number, alpha: number,
) {
  const dw = cw * (160 / 104);
  const dh = dw * (116 / 160);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(glowSprite(color), -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function CardField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const nav = navigator as Navigator & { deviceMemory?: number };
    // Low-tier phones get FEWER cards, never a frozen still — the float and
    // the scroll-open are the whole point, and sprites keep them cheap.
    const lowTier = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cards: FieldCard[] = [];
    let raf = 0;
    let running = true;
    let visible = true;
    let lastW = 0;
    let lastH = 0;
    let lastScroll = getScrollTop();
    let vel = 0;
    const start = performance.now();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const build = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      lastW = w; lastH = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // ~350-card feel on EVERY screen: mobile 300, tablet 325, desktop 350.
      const count = lowTier ? 230 : w < 640 ? 300 : w < 1024 ? 325 : 350;
      const vh = window.innerHeight;
      // Assembled cluster sits right behind the headline (first viewport),
      // not spread over the whole tall hero where half of it hides behind
      // the campus photo.
      const cx = w * 0.5;
      const cy = Math.max(320, Math.min(460, h * 0.38));
      const rx = w * 0.49;
      const ry = w < 640 ? 300 : 345;
      const firstView = Math.min(h, vh * 1.15);
      cards = Array.from({ length: count }, (_, i) => {
        const t = i / count;
        // Assembled: concentric stepwell (bawli) tiers — six levels around
        // the headline, glowing yellow at the centre. (Design motif only.)
        const tier = Math.min(5, Math.floor(Math.sqrt(t) * 6));
        const angle = i * 2.399963 + tier * 0.35;
        const rf = 0.15 + 0.85 * Math.pow(t, 0.65);
        const ax = cx + Math.cos(angle) * rx * rf + (Math.random() - 0.5) * 16;
        const ay = cy + Math.sin(angle) * ry * rf + (Math.random() - 0.5) * 16;
        // Open field: cards burst outward to fill the hero and STAY there
        // floating — 65% land in the first viewport so the opening is seen,
        // the rest spread down around the campus photo.
        const edge = Math.random() < 0.45;
        const ox = edge
          ? (Math.random() < 0.5 ? Math.random() * w * 0.24 : w * (0.76 + Math.random() * 0.24))
          : w * (0.02 + Math.random() * 0.96);
        const oy = Math.random() < 0.65
          ? 24 + Math.random() * Math.max(120, firstView - 48)
          : firstView + Math.random() * Math.max(60, h - firstView - 30);
        const z = 0.5 + Math.random() * 0.85;
        const cw = (15 + Math.random() * 30) * z;
        return {
          ax, ay, ox, oy,
          w: cw, z,
          rot: (Math.random() - 0.5) * 0.7,
          rotDir: Math.random() > 0.5 ? 1 : -1,
          color: tier === 0 ? "#ffe04a" : (PALETTE[i % PALETTE.length] ?? "#a5adff"),
          alpha: 0.55 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.55 + Math.random() * 0.85,
          glyph: i % 23 === 0 && cw > 24 ? (GLYPHS[Math.floor(i / 23) % GLYPHS.length] ?? "") : "",
          circle: i % 11 === 0,
          seed: Math.random(),
        };
      }).sort((a, b) => a.z - b.z);
    };

    const draw = (now: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const scrollTop = getScrollTop();
      vel += ((scrollTop - lastScroll) - vel) * 0.12;
      lastScroll = scrollTop;
      const velClamped = Math.max(-60, Math.min(60, vel));
      // Ek-dam open: fully open within the first ~500px of scroll, while
      // the hero is still on screen — no dead-zone hold, no flying away.
      const vh = window.innerHeight;
      const openDist = Math.max(320, Math.min(540, vh * 0.62));
      const scrollOpen = reduced ? 0 : Math.min(1, Math.max(0, (scrollTop - 16) / openDist));
      // Load: cards settle together from slightly-open in under a second,
      // then hold assembled, floating, until the user scrolls.
      const introP = reduced ? 1 : Math.min(1, (now - start) / 900);
      const introOpen = (1 - (1 - Math.pow(1 - introP, 3))) * 0.32;
      const open = Math.max(scrollOpen, introOpen);
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      const time = now / 1000;
      const cx = w * 0.5;
      const cy = Math.max(320, Math.min(460, h * 0.38));

      // Pulsing core glow behind the assembled cluster.
      const coreR = (w < 640 ? 240 : 380) * (0.75 + open * 0.55) * (reduced ? 1 : 1 + Math.sin(time * 1.6) * 0.05);
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
      core.addColorStop(0, `rgba(77,87,255,${0.42 * (1 - open * 0.45)})`);
      core.addColorStop(0.55, `rgba(255,141,189,${0.16 * (1 - open * 0.45)})`);
      core.addColorStop(1, "rgba(77,87,255,0)");
      ctx.fillStyle = core;
      ctx.fillRect(cx - coreR, cy - coreR, coreR * 2, coreR * 2);

      const pos = (c: FieldCard) => {
        // Per-card stagger + overshoot easing = one sudden burst outward.
        const lp = Math.min(1, Math.max(0, (open - c.seed * 0.22) / 0.78));
        const e = 1 + 2.4 * Math.pow(lp - 1, 3) + 1.4 * Math.pow(lp - 1, 2);
        const floatAmp = reduced ? 0 : 1;
        return {
          e,
          x: c.ax + (c.ox - c.ax) * e
            + Math.cos(time * c.speed * 0.9 + c.phase) * (5 + 8 * e) * c.z * floatAmp
            + pointer.x * 36 * c.z + velClamped * 0.3 * c.z,
          // Parallax lag once open: cards drift slower than the page, so
          // they stay floating in view instead of scrolling away.
          y: c.ay + (c.oy - c.ay) * e
            + Math.sin(time * c.speed + c.phase) * (9 + 11 * e) * c.z * floatAmp
            + pointer.y * 24 * c.z
            + Math.min(scrollTop, 700) * 0.3 * c.z * Math.min(1, Math.max(0, e)),
        };
      };

      // Constellation lines while the stepwell is still assembled.
      if (open < 0.5) {
        ctx.save();
        ctx.strokeStyle = "#a5adff";
        ctx.lineWidth = 1;
        ctx.globalAlpha = (0.5 - open) * 0.9;
        ctx.beginPath();
        for (let i = 0; i + 7 < cards.length; i += 5) {
          const a = cards[i];
          const b = cards[i + 7];
          if (!a || !b) continue;
          const pa = pos(a);
          const pb = pos(b);
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (!c) continue;
        const p = pos(c);
        if (p.x < -90 || p.x > w + 90 || p.y < -90 || p.y > h + 90) continue;
        const e = Math.min(1, Math.max(0, p.e));
        const scale = (0.82 + 0.38 * e) * (reduced ? 1 : 1 + Math.sin(time * 1.3 + c.phase) * 0.05);
        const cw = c.w * scale;
        const rot = c.rot * (0.6 + 0.7 * e) + e * c.rotDir * 0.85
          + (reduced ? 0 : Math.sin(time * 0.7 + c.phase) * 0.1)
          + velClamped * 0.0018 * c.z;
        const alpha = c.alpha * (1 - 0.16 * e);
        if (c.circle) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, alpha);
          ctx.shadowColor = c.color;
          ctx.shadowBlur = 16 * c.z;
          ctx.fillStyle = c.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, cw / 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          drawGlowCard(ctx, c.color, p.x, p.y, cw, rot, alpha);
        }
        if (c.glyph) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(rot);
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "#0a0c2e";
          ctx.font = `800 ${Math.max(10, cw * 0.38)}px Archivo, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(c.glyph, 0, 1);
          ctx.restore();
        }
      }
    };

    const loop = (now: number) => {
      if (!running) return;
      if (visible && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };

    build();
    if (reduced) {
      draw(performance.now());
    } else {
      raf = requestAnimationFrame(loop);
    }
    // Rebuild only on real size changes — mobile URL-bar show/hide must not
    // reshuffle the whole field mid-scroll.
    const ro = new ResizeObserver(() => {
      const parent = canvas.parentElement;
      if (!parent) return;
      if (Math.abs(parent.clientWidth - lastW) > 40 || Math.abs(parent.clientHeight - lastH) > 160) {
        build();
        if (reduced) draw(performance.now());
      }
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; }, { threshold: 0 });
    io.observe(canvas);
    const onPointer = (e: globalThis.PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]" />;
}

/* ---------------- hero ---------------- */
function Hero() {
  const imgRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (imgRef.current) {
          const y = Math.min(getScrollTop(), 700);
          imgRef.current.style.transform = `scale(1.12) translateY(${y * 0.06}px)`;
        }
      });
    };
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => { document.removeEventListener("scroll", onScroll, { capture: true }); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="home" className="relative overflow-hidden">
      {/* ambient glows */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-30 blur-[130px]" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[-8rem] top-1/3 h-80 w-80 rounded-full bg-[var(--pink)] opacity-15 blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-[-8rem] bottom-0 h-80 w-80 rounded-full bg-[var(--yellow)] opacity-10 blur-[110px]" />
      {/* readability veil sits UNDER the card field now — the glowing cards
          must never be dimmed behind it (owner phone check, 2026-12-25) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_30%_46%,rgba(7,8,24,0.52),rgba(7,8,24,0.22)_55%,transparent_78%)] lg:bg-[radial-gradient(ellipse_48%_62%_at_26%_48%,rgba(7,8,24,0.55),rgba(7,8,24,0.24)_58%,transparent_80%)]" />
      <CardField />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-t from-[var(--bg)] to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 text-center sm:px-6 lg:pb-20 lg:pt-14">
        {/* vertical side labels */}
        <p aria-hidden="true" className="absolute left-2 top-40 hidden font-mono text-[10px] font-bold tracking-[0.45em] text-[rgba(143,153,255,0.75)] [writing-mode:vertical-rl] lg:block">BAWLI SAAJ · THANAMANDI · RAJOURI</p>
        <p aria-hidden="true" className="absolute right-2 top-40 hidden font-mono text-[10px] font-bold tracking-[0.45em] text-[rgba(255,141,189,0.8)] [writing-mode:vertical-rl] lg:block">EST. 2002 · JKBOSE · NURSERY—12</p>

        <Reveal>
          <p className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[rgba(255,224,74,0.7)] bg-[rgba(7,8,24,0.88)] px-5 py-2 font-mono text-xs font-black tracking-[0.25em] text-[var(--yellow)] shadow-[0_0_30px_rgba(255,224,74,0.25)] backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--yellow)] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--yellow)]" />
            </span>
            ADMISSIONS OPEN
          </p>
        </Reveal>
        <Reveal delay={90}>
          <p className="relative z-10 mx-auto mt-7 w-fit rounded-full bg-[rgba(7,8,24,0.72)] px-4 py-1.5 font-mono text-[11px] font-bold tracking-[0.34em] text-[var(--peri)] backdrop-blur-md sm:text-sm">
            ENGLISH MEDIUM PUBLIC HIGHER SECONDARY SCHOOL
          </p>
        </Reveal>
        <Reveal delay={180}>
          <h1 className="mt-4 font-black uppercase leading-[0.88] tracking-tight [text-shadow:0_4px_34px_rgba(7,8,24,0.9)]">
            <span className="block whitespace-nowrap text-[12.5vw] sm:text-8xl lg:text-[9.5rem]">Education</span>
            <span className="block text-[11vw] text-transparent sm:text-7xl lg:text-[7.5rem]" style={{ WebkitTextStroke: "2px rgba(143,153,255,0.85)" }}>for</span>
            <span className="shimmer block whitespace-nowrap text-[12.5vw] sm:text-8xl lg:text-[9.5rem]">Excellence</span>
          </h1>
        </Reveal>
        <Reveal delay={270}>
          <p className="mx-auto mt-7 max-w-2xl rounded-3xl bg-[rgba(7,8,24,0.55)] px-5 py-4 text-base font-medium leading-relaxed text-[#dfe3ff] backdrop-blur-[3px] [text-shadow:0_2px_18px_rgba(7,8,24,0.95)] sm:text-lg">
            Nursery to Class 12 under JKBOSE, serving Bawli Saaj since 2002 — 600+ students,
            25 teachers, two campuses and a library of 2000+ books.
          </p>
        </Reveal>
        <Reveal delay={350}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Magnetic href="#admissions" className="glow-cta rounded-full bg-[var(--yellow)] px-8 py-4 text-base font-extrabold text-[#141038] hover:bg-[#ffec7a]">
              Apply for Admission <IconArrow className="h-5 w-5" />
            </Magnetic>
            <Magnetic href={PHONE_HREF} ariaLabel={`Call the school on ${PHONE_DISPLAY}`} className="rounded-full border border-[var(--border)] bg-[rgba(16,18,46,0.7)] px-8 py-4 text-base font-bold text-[var(--text)] backdrop-blur hover:border-[var(--peri)]">
              <IconPhone className="h-5 w-5 text-[var(--peri)]" /> {PHONE_DISPLAY}
            </Magnetic>
          </div>
          <p aria-hidden="true" className="mt-6 font-mono text-[10px] tracking-[0.22em] text-[rgba(198,203,245,0.9)] [text-shadow:0_2px_14px_rgba(7,8,24,0.95)]">
            SYS.STATUS: ADMISSIONS_OPEN {"//"} BOARD: JKBOSE {"//"} CAMPUSES: 02 {"//"} DEPTH: NURSERY→12
          </p>
          <p aria-hidden="true" className="mt-5 flex items-center justify-center gap-2.5 font-mono text-[11px] font-black tracking-[0.3em] text-[var(--yellow)] [text-shadow:0_2px_16px_rgba(7,8,24,0.95)]">
            <span className="animate-bounce text-base leading-none">↓</span>
            SCROLL — WATCH THE CARDS OPEN
            <span className="animate-bounce text-base leading-none">↓</span>
          </p>
        </Reveal>

        {/* cinematic campus strip */}
        <Reveal delay={250} className="relative mx-auto mt-12 max-w-5xl">
          <div aria-hidden="true" className="spin-slow pointer-events-none absolute -right-10 -top-12 z-10 hidden h-48 w-48 rounded-full border border-dashed border-[rgba(143,153,255,0.5)] sm:block">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--yellow)] shadow-[0_0_16px_rgba(255,224,74,0.95)]" />
            <span className="absolute bottom-5 right-2 h-2 w-2 rounded-full bg-[var(--pink)] shadow-[0_0_12px_rgba(255,141,189,0.95)]" />
          </div>
          <div aria-hidden="true" className="spin-slow pointer-events-none absolute -bottom-12 -left-10 z-10 hidden h-40 w-40 rounded-full border border-[rgba(255,141,189,0.4)] sm:block" style={{ animationDirection: "reverse", animationDuration: "22s" }}>
            <span className="absolute left-4 top-4 h-2.5 w-2.5 rounded-full bg-[var(--peri)] shadow-[0_0_14px_rgba(143,153,255,0.95)]" />
          </div>
          <div {...tiltHandlers(5)} className="spot relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] shadow-[0_40px_100px_rgba(27,35,216,0.5)] transition-transform duration-200 ease-out will-change-transform">
            <img ref={imgRef} src={buildingCloseup} alt="English Medium Public Higher Secondary School Bawli building, yellow and navy, under a blue sky"
              className="h-[21rem] w-full scale-[1.12] object-cover object-[50%_30%] sm:h-[27rem]" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(7,8,24,0.82)] via-transparent to-[rgba(7,8,24,0.15)]" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-left sm:p-7">
              <div>
                <p className="font-mono text-[11px] font-black tracking-[0.28em] text-[var(--yellow)]">EMPHSS BAWLI</p>
                <p className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">Our campus in the hills of Rajouri</p>
              </div>
              <div className="flex gap-2.5">
                <p className="rounded-2xl bg-[rgba(7,8,24,0.75)] px-3.5 py-2.5 text-center backdrop-blur">
                  <span className="block text-xl font-black leading-none text-[var(--peri)]">600+</span>
                  <span className="mt-1 block font-mono text-[9px] tracking-widest text-[var(--dim)]">STUDENTS</span>
                </p>
                <p className="rounded-2xl bg-[rgba(7,8,24,0.75)] px-3.5 py-2.5 text-center backdrop-blur">
                  <span className="block text-xl font-black leading-none text-[var(--yellow)]">100%</span>
                  <span className="mt-1 block font-mono text-[9px] tracking-widest text-[var(--dim)]">BOARD RESULTS</span>
                </p>
                <p className="hidden rounded-2xl bg-[rgba(7,8,24,0.75)] px-3.5 py-2.5 text-center backdrop-blur sm:block">
                  <span className="block text-xl font-black leading-none text-[var(--pink)]">2000+</span>
                  <span className="mt-1 block font-mono text-[9px] tracking-widest text-[var(--dim)]">LIBRARY BOOKS</span>
                </p>
              </div>
            </div>
          </div>
          {/* spinning badge overlapping the strip */}
          <div aria-hidden="true" className="absolute -top-9 left-4 z-10 hidden h-28 w-28 sm:block">
            <svg viewBox="0 0 100 100" className="spin-slow h-full w-full">
              <defs><path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <circle cx="50" cy="50" r="49" fill="rgba(16,18,46,0.88)" stroke="rgba(143,153,255,0.45)" />
              <text fill="#ffe04a" fontSize="10.5" fontWeight="700" letterSpacing="2.5" fontFamily="Spline Sans Mono, monospace">
                <textPath href="#badge-circle">ADMISSIONS OPEN • EMPHSS BAWLI •</textPath>
              </text>
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[var(--peri)]"><IconGrad className="h-8 w-8" /></span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Marquee() {
  const items = ["Admissions Open", "Nursery to Class 12", "JKBOSE", "100% Board Results", "Education for Excellence", "Six School Buses", "Library of 2000+ Books", "Since 2002"];
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-6 pr-6 text-sm font-extrabold uppercase tracking-wider sm:text-base">
          {item} <IconSpark className="h-4 w-4 shrink-0 text-[var(--yellow)]" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee-wrap relative overflow-hidden border-y border-[var(--border)] bg-[var(--accent)] py-3.5 text-white">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ---------------- stats ---------------- */
function Stats() {
  const stats: Array<{ value: number; suffix: string; label: string; color: string }> = [
    { value: 600, suffix: "+", label: "Students", color: "text-[var(--peri)]" },
    { value: 25, suffix: "", label: "Teachers", color: "text-[var(--yellow)]" },
    { value: 100, suffix: "%", label: "Board results", color: "text-[var(--pink)]" },
    { value: 2000, suffix: "+", label: "Library books", color: "text-[var(--peri)]" },
    { value: 6, suffix: "", label: "School buses", color: "text-[var(--yellow)]" },
    { value: 2002, suffix: "", label: "Founded", color: "text-[var(--pink)]" },
  ];
  return (
    <section aria-label="School in numbers" className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p aria-hidden="true" className="mb-4 flex items-center gap-3 font-mono text-[10px] font-bold tracking-[0.3em] text-[rgba(143,153,255,0.8)]"><span className="h-2 w-2 animate-pulse rounded-full bg-[var(--yellow)] shadow-[0_0_12px_rgba(255,224,74,0.95)]" /> SCHOOL.DATA // LIVE TELEMETRY</p>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[rgba(143,153,255,0.18)] shadow-[0_30px_80px_rgba(7,8,24,0.55)] sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 80}>
            <div {...tiltHandlers(10)} className="spot relative h-full overflow-hidden bg-[var(--surface)] px-4 py-8 text-center transition-transform duration-200 ease-out">
              <span aria-hidden="true" className="spin-slow pointer-events-none absolute -top-9 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full border border-dashed border-[rgba(143,153,255,0.35)]" />
              <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-16 w-28 -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-25 blur-2xl" />
              <p className={`relative text-3xl font-black tracking-tight sm:text-4xl ${s.color}`}>
                <CountUp value={s.value} suffix={s.suffix} label={s.label} />
              </p>
              <p className="relative mt-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--dim)]">{s.label}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- about ---------------- */
function About() {
  const [campus, setCampus] = useState(0);
  const campuses = [
    {
      name: "Main Campus",
      classes: "Classes 5–12",
      text: "The senior campus at Bawli Saaj, where students grow from middle school through secondary and higher secondary under JKBOSE.",
      color: "text-[var(--yellow)]",
      border: "hover:border-[rgba(255,224,74,0.55)]",
    },
    {
      name: "New Campus",
      classes: "Nursery – Class 5",
      text: "A dedicated early-years campus where our youngest learners build strong foundations in reading, writing and number work.",
      color: "text-[var(--pink)]",
      border: "hover:border-[rgba(255,141,189,0.55)]",
    },
  ];
  const leaders = [
    { name: "Ahtasham Bhatti", role: "Owner / Principal", initials: "AB", color: "bg-[var(--accent)]" },
    { name: "Khalid Latief", role: "School Incharge", initials: "KL", color: "bg-[#8a1c5c]" },
  ];
  return (
    <section id="about" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-15 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading index="01 · ABOUT THE SCHOOL" title={<>A school the hills<br className="hidden sm:block" /> of Rajouri trust</>} />
        <Reveal className="mt-10 max-w-4xl">
          <WordReveal
            className="text-2xl font-bold leading-snug tracking-tight sm:text-[2.1rem]"
            text="Since 2002, English Medium Public Higher Secondary School has given the children of Bawli Saaj and Thanamandi one promise — Education for Excellence, from a child's first day in Nursery to the Class 12 board examination."
          />
        </Reveal>

        <Reveal className="mt-14">
          <div className="flex flex-wrap items-center justify-center gap-2.5" role="group" aria-label="Switch campus">
            {campuses.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={campus === i} onClick={() => setCampus(i)}
                className={`rounded-full px-6 py-3 text-sm font-extrabold transition-all duration-300 ${
                  campus === i ? "scale-[1.04] bg-[var(--accent)] text-white shadow-[0_10px_30px_rgba(27,35,216,0.55)]" : "border border-[var(--border)] text-[var(--dim)] hover:border-[var(--peri)] hover:text-white"
                }`}>
                {c.name} · {c.classes}
              </button>
            ))}
          </div>
        </Reveal>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {campuses.map((c, i) => (
            <Reveal key={c.name} delay={i * 120}>
              <article {...tiltHandlers(6)} aria-current={campus === i || undefined} className={`spot h-full rounded-[2rem] border bg-[var(--surface)] p-7 transition-[transform,border-color,box-shadow,opacity] duration-300 ease-out sm:p-9 ${c.border} ${
                campus === i ? "border-[var(--peri)] shadow-[0_0_44px_rgba(27,35,216,0.45)]" : "border-[var(--border)] opacity-70"
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(143,153,255,0.12)] ${c.color}`}>
                    <IconBuilding className="h-7 w-7" />
                  </span>
                  <span className="rounded-full border border-[var(--border)] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wider">{c.classes}</span>
                </div>
                <h3 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">{c.name}</h3>
                <p className="mt-3 leading-relaxed text-[var(--dim)]">{c.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-[1.2fr_1fr_1fr]">
          <Reveal>
            <article className="spot h-full rounded-[2rem] border border-[var(--border)] bg-gradient-to-br from-[var(--surface2)] to-[var(--surface)] p-7 sm:p-8">
              <h3 className="font-mono text-xs font-bold tracking-[0.25em] text-[var(--peri)]">AT A GLANCE</h3>
              <ul className="mt-5 space-y-3.5 text-[15px]">
                {[
                  ["Board", "JKBOSE"],
                  ["Classes", "Nursery to Class 12"],
                  ["School hours", "Mon–Sat · 8 AM – 3 PM"],
                  ["Location", ADDRESS],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-baseline justify-between gap-4 border-b border-[rgba(143,153,255,0.14)] pb-3 last:border-0 last:pb-0">
                    <span className="shrink-0 text-[var(--dim)]">{k}</span>
                    <span className="text-right font-bold">{v}</span>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
          {leaders.map((l, i) => (
            <Reveal key={l.name} delay={100 + i * 100}>
              <article {...tiltHandlers(8)} className="spot flex h-full flex-col items-start rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-7 transition-transform duration-200 ease-out sm:p-8">
                <span aria-hidden="true" className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-black text-white shadow-lg ${l.color}`}>{l.initials}</span>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight">{l.name}</h3>
                <p className="mt-1 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--peri)]">{l.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                  {i === 0
                    ? "Leading EMPHSS Bawli with one goal — every child of this area deserves quality English-medium education close to home."
                    : "Looking after the day-to-day running of the school so teachers can teach and students can learn, every single day."}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* orbital timeline 2002 → silver jubilee */}
        <Reveal className="mt-14">
          <h3 className="text-center font-mono text-xs font-bold tracking-[0.3em] text-[var(--peri)]">OUR JOURNEY</h3>
          <div className="relative mt-9">
            <div aria-hidden="true" className="absolute left-[15px] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-[var(--peri)] via-[var(--pink)] to-[var(--yellow)] opacity-60 md:left-0 md:right-0 md:top-[15px] md:h-px md:w-auto md:bg-gradient-to-r" />
            <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
              {[
                { year: "2002", title: "The school begins", text: "EMPHSS is founded at Bawli Saaj with one motto — Education for Excellence.", dot: "bg-[var(--peri)] shadow-[0_0_16px_rgba(143,153,255,0.9)]", color: "text-[var(--peri)]" },
                { year: "Today", title: "600+ students strong", text: "Two campuses, 25 teachers, six buses and a library of 2000+ books.", dot: "bg-[var(--pink)] shadow-[0_0_16px_rgba(255,141,189,0.9)]", color: "text-[var(--pink)]" },
                { year: "Now", title: "Admissions open", text: "Nursery to Class 12 admissions are open — send an enquiry or call the school office.", dot: "bg-[var(--yellow)] shadow-[0_0_16px_rgba(255,224,74,0.9)]", color: "text-[var(--yellow)]" },
                { year: "2027", title: "Silver jubilee year", text: "25 years of EMPHSS — a quarter century of learning in Bawli Saaj.", dot: "bg-white shadow-[0_0_16px_rgba(255,255,255,0.9)]", color: "text-white" },
              ].map((t) => (
                <li key={t.year} className="relative pl-12 md:pl-0 md:pt-12 md:text-center">
                  <span aria-hidden="true" className={`absolute left-[9px] top-1 h-3.5 w-3.5 rounded-full md:left-1/2 md:top-[9px] md:-translate-x-1/2 ${t.dot}`} />
                  <p className={`font-mono text-sm font-black tracking-widest ${t.color}`}>{t.year}</p>
                  <h4 className="mt-1.5 font-extrabold tracking-tight">{t.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{t.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- stepwell stage selector ---------------- */
const CLUSTERS = [
  {
    id: "early", label: "Nursery – Class 5", campus: "New Campus", levels: [0, 1],
    title: "The first steps down",
    text: "Our youngest learners start at the New Campus — phonics, handwriting, number sense and good habits, taught with patience and play. Class 5 bridges into the Main Campus.",
    color: "text-[var(--pink)]", activeBg: "bg-[var(--pink)] text-[#2b0a1c]",
  },
  {
    id: "middle", label: "Classes 6 – 10", campus: "Main Campus · JKBOSE", levels: [2, 3],
    title: "Deeper into learning",
    text: "At the Main Campus, concepts deepen across languages, mathematics, science and social science — building steadily towards the JKBOSE Class 10 board examination.",
    color: "text-[var(--peri)]", activeBg: "bg-[var(--peri)] text-[#0a0c2e]",
  },
  {
    id: "senior", label: "Classes 11 – 12", campus: "Main Campus · JKBOSE", levels: [4],
    title: "Light at the centre",
    text: "Higher secondary under JKBOSE — the final level, where students prepare for board success and everything that comes after school.",
    color: "text-[var(--yellow)]", activeBg: "bg-[var(--yellow)] text-[#141038]",
  },
] as const;
const STEP_LEVELS = ["Nursery", "Classes 1–5", "Classes 6–8", "Classes 9–10", "Classes 11–12"];

function StageSelector() {
  const [selected, setSelected] = useState(0);
  const cluster = CLUSTERS[selected] ?? CLUSTERS[0];
  return (
    <Reveal className="mt-14">
      <div className="spot relative overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-20 blur-[100px]" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Descend the steps of learning</h3>
            <p className="mt-3 leading-relaxed text-[var(--dim)]">
              Our design motif is a <em className="not-italic font-semibold text-[var(--text)]">bawli</em> — a stepwell.
              Each level down is a stage of school, from a child's first day in Nursery to the light of Class 12 at the centre.
              Choose a stage to explore it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Choose a school stage">
              {CLUSTERS.map((c, i) => (
                <button key={c.id} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}
                  className={`rounded-full px-5 py-3 text-sm font-extrabold transition-all duration-300 ${
                    selected === i ? `${c.activeBg} scale-[1.04] shadow-lg` : "border border-[var(--border)] text-[var(--dim)] hover:border-[var(--peri)] hover:text-white"
                  }`}>
                  {c.label}
                </button>
              ))}
            </div>
            <div key={cluster.id} className="pop-in mt-7">
              <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[var(--dim)]">{cluster.campus.toUpperCase()}</p>
              <h4 className={`mt-2 text-xl font-extrabold tracking-tight ${cluster.color}`}>{cluster.title}</h4>
              <p className="mt-2 leading-relaxed text-[var(--dim)]">{cluster.text}</p>
            </div>
          </div>
          <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
            <div className="pointer-events-none absolute bottom-0 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full bg-[var(--yellow)] opacity-25 blur-[60px]" />
            <div className="relative flex flex-col items-center gap-2">
              {STEP_LEVELS.map((level, i) => {
                const active = (cluster.levels as readonly number[]).includes(i);
                return (
                  <div key={level}
                    className={`flex items-center justify-between rounded-2xl border px-5 py-3.5 font-mono text-xs font-bold tracking-wider transition-all duration-500 ${
                      active
                        ? "border-[rgba(255,224,74,0.7)] bg-[rgba(255,224,74,0.14)] text-[var(--yellow)] shadow-[0_0_28px_rgba(255,224,74,0.25)]"
                        : "border-[var(--border)] bg-[rgba(7,8,24,0.55)] text-[var(--dim)]"
                    }`}
                    style={{ width: `${100 - i * 13}%` }}>
                    <span>{level.toUpperCase()}</span>
                    <span className={active ? "text-[var(--yellow)]" : "text-[rgba(143,153,255,0.5)]"}>{active ? "◆" : "◇"}</span>
                  </div>
                );
              })}
              <div className="mt-1 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--yellow)] text-[#141038] shadow-[0_0_36px_rgba(255,224,74,0.75)]">
                <IconGrad className="h-6 w-6" />
              </div>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.22em] text-[var(--dim)]">EDUCATION FOR EXCELLENCE</p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ---------------- academics ---------------- */
function Academics() {
  const stages = [
    { icon: IconSpark, color: "text-[var(--pink)]", bg: "bg-[rgba(255,141,189,0.12)]", title: "Early Years", range: "Nursery – Class 5", campus: "New Campus", text: "Phonics, handwriting, number sense and good habits — the foundation years, taught with patience and play." },
    { icon: IconBook, color: "text-[var(--peri)]", bg: "bg-[rgba(143,153,255,0.12)]", title: "Middle School", range: "Classes 6–8", campus: "Main Campus", text: "Concepts deepen across languages, mathematics, science and social science as students learn to study independently." },
    { icon: IconGrad, color: "text-[var(--yellow)]", bg: "bg-[rgba(255,224,74,0.12)]", title: "Secondary", range: "Classes 9–10", campus: "Main Campus · JKBOSE", text: "Focused preparation for the JKBOSE Class 10 board examination, with regular tests and revision built into the year." },
    { icon: IconTrophy, color: "text-[var(--pink)]", bg: "bg-[rgba(255,141,189,0.12)]", title: "Higher Secondary", range: "Classes 11–12", campus: "Main Campus · JKBOSE", text: "The final step — Class 11 and 12 under JKBOSE, preparing students for board success and what comes after school." },
  ];
  return (
    <section id="academics" className="relative scroll-mt-28 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="02 · ACADEMICS"
          title="One journey, Nursery to Class 12"
          sub="Every stage is planned as one continuous path under the Jammu and Kashmir Board of School Education (JKBOSE) — school runs Monday to Saturday, 8 AM to 3 PM."
        />
        <StageSelector />
        <div className="relative mt-14">
          <div aria-hidden="true" className="absolute left-[27px] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-[var(--pink)] via-[var(--peri)] to-[var(--yellow)] opacity-50 lg:left-0 lg:right-0 lg:top-[27px] lg:h-px lg:w-auto lg:bg-gradient-to-r" />
          <div className="grid gap-10 lg:grid-cols-4 lg:gap-6">
            {stages.map((s, i) => (
              <Reveal key={s.title} delay={i * 130}>
                <article className="relative pl-[4.5rem] lg:pl-0 lg:pt-[4.5rem]">
                  <span className={`absolute left-0 top-0 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-lg ${s.color}`}>
                    <s.icon className="h-7 w-7" />
                  </span>
                  <div {...tiltHandlers(7)} className="spot h-full rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-6 transition-transform duration-200 ease-out">
                    <p className="inline-block rounded-full bg-[rgba(255,141,189,0.14)] px-2.5 py-1 font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pink)]">{s.campus.toUpperCase()}</p>
                    <h3 className="mt-2 text-xl font-extrabold tracking-tight">{s.title}</h3>
                    <p className={`mt-1 font-mono text-sm font-bold ${s.color}`}>{s.range}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{s.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="mt-12">
          <div className="flex flex-col items-center justify-between gap-5 rounded-[2rem] border border-[rgba(255,224,74,0.4)] bg-[rgba(255,224,74,0.06)] px-7 py-7 text-center sm:px-10 lg:flex-row lg:text-left">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="relative hidden h-20 w-20 shrink-0 sm:block">
                <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,224,74,0.18)" strokeWidth="7" />
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#ffe04a" strokeWidth="7" strokeLinecap="round"
                    strokeDasharray="213.6" strokeDashoffset="0" style={{ filter: "drop-shadow(0 0 8px rgba(255,224,74,0.8))" }} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-base font-black text-[var(--yellow)]">100%</span>
              </span>
              <div>
                <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">100% board results</h3>
                <p className="mt-1 text-sm text-[var(--dim)] sm:text-base">Our students' board success is the result of steady teaching, regular testing and close attention to every child. <span className="font-mono text-xs">(School-reported result.)</span></p>
              </div>
            </div>
            <Magnetic href="#admissions" className="shrink-0 rounded-full bg-[var(--yellow)] px-6 py-3 font-extrabold text-[#141038] hover:bg-[#ffec7a]">
              Join EMPHSS <IconArrow className="h-5 w-5" />
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- facilities ---------------- */
function Facilities() {
  const items = [
    { icon: IconBook, color: "text-[var(--peri)]", title: "Library — 2000+ books", text: "A school library of more than two thousand books that students use to read beyond the textbook." },
    { icon: IconBus, color: "text-[var(--yellow)]", title: "Six school buses", text: "Our own fleet of six buses brings students to school safely from the surrounding areas." },
    { icon: IconBuilding, color: "text-[var(--pink)]", title: "Two campuses", text: "Main Campus for Classes 5–12 and a New Campus for Nursery to Class 5, each suited to its age group." },
    { icon: IconUsers, color: "text-[var(--peri)]", title: "25 teachers", text: "A teaching team of 25 for 600+ students — small enough that every child is known by name." },
    { icon: IconClock, color: "text-[var(--yellow)]", title: "Full school day", text: "Monday to Saturday, 8 AM to 3 PM — a complete, disciplined school day, six days a week." },
    { icon: IconTrophy, color: "text-[var(--pink)]", title: "100% board results", text: "A record of complete success in board examinations that families across Thanamandi rely on." },
  ];
  return (
    <section id="facilities" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute right-[-10rem] top-10 h-96 w-96 rounded-full bg-[var(--accent)] opacity-20 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading index="03 · FACILITIES" title="Everything a student needs" sub="The facilities our families actually use, every school day." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 110} className={i === 0 || i === 3 ? "sm:col-span-2 lg:col-span-2" : ""}>
              <article {...tiltHandlers(8)} className="spot group relative h-full overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-7 transition-transform duration-200 ease-out">
                <span aria-hidden="true" className="absolute right-5 top-3 select-none text-6xl font-black text-transparent opacity-40" style={{ WebkitTextStroke: "1.5px rgba(143,153,255,0.55)" }}>{String(i + 1).padStart(2, "0")}</span>
                <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(143,153,255,0.1)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${f.color}`}>
                  <f.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--dim)]">{f.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- gallery ---------------- */
const GALLERY = [
  { src: buildingCloseup, alt: "Front view of the EMPHSS Bawli school building with its name board", caption: "EMPHSS Bawli — front view" },
  { src: buildingWide, alt: "The yellow and navy EMPHSS Bawli building seen through green trees", caption: "The campus among the green hills" },
  { src: buildingWide2, alt: "Wide view of the EMPHSS Bawli building under a clear blue sky", caption: "Wide view of the school building" },
];

function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((v) => (v === null ? v : (v + 1) % GALLERY.length));
      if (e.key === "ArrowLeft") setOpen((v) => (v === null ? v : (v + GALLERY.length - 1) % GALLERY.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const current = open === null ? undefined : GALLERY[open];

  return (
    <section id="gallery" className="relative scroll-mt-28 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading index="04 · GALLERY" title="Our campus, in pictures" sub="Real photographs of the school building at Bawli Saaj. Tap any photo to view it full screen." />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {GALLERY.map((g, i) => (
            <Reveal key={g.caption} delay={i * 120} className={i === 1 ? "md:mt-12" : i === 2 ? "md:mt-24" : ""}>
              <button type="button" onClick={() => setOpen(i)} aria-label={`View photo: ${g.caption}`}
                className="group relative block w-full overflow-hidden rounded-[1.75rem] border border-[var(--border)] text-left shadow-lg">
                <img src={g.src} alt={g.alt} loading="lazy"
                  className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${i === 0 ? "h-96 md:h-[28rem]" : "h-72 md:h-[28rem]"}`} />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[rgba(7,8,24,0.85)] via-transparent to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                <span className="absolute bottom-0 left-0 right-0 flex items-center justify-between gap-3 p-5">
                  <span className="font-bold">{g.caption}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(255,224,74,0.9)] font-black text-[#141038] transition-transform duration-300 group-hover:rotate-45">+</span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {current && open !== null && (
        <div role="dialog" aria-modal="true" aria-label={`Photo viewer: ${current.caption}`}
          className="fixed inset-0 z-[80] flex flex-col bg-[rgba(4,5,18,0.94)] p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setOpen(null)}>
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 pb-4">
            <p className="font-bold">{current.caption} <span className="ml-2 font-mono text-xs text-[var(--dim)]">{open + 1} / {GALLERY.length}</span></p>
            <button type="button" aria-label="Close photo viewer" onClick={() => setOpen(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--peri)]">
              <IconX className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img key={current.src} src={current.src} alt={current.alt} className="pop-in max-h-[72vh] w-auto max-w-full rounded-3xl border border-[var(--border)] object-contain shadow-2xl" />
            <button type="button" aria-label="Previous photo" onClick={() => setOpen((open + GALLERY.length - 1) % GALLERY.length)}
              className="absolute left-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border)] bg-[rgba(16,18,46,0.85)] backdrop-blur hover:border-[var(--peri)] sm:-left-4">
              <IconChevronL className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => setOpen((open + 1) % GALLERY.length)}
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border)] bg-[rgba(16,18,46,0.85)] backdrop-blur hover:border-[var(--peri)] sm:-right-4">
              <IconChevronR className="h-5 w-5" />
            </button>
          </div>
          <div className="flex justify-center gap-2 pt-5">
            {GALLERY.map((g, i) => (
              <button key={g.caption} type="button" aria-label={`Show photo ${i + 1}: ${g.caption}`} onClick={(e) => { e.stopPropagation(); setOpen(i); }}
                className={`h-2.5 min-h-0 rounded-full transition-all duration-300 ${i === open ? "w-9 bg-[var(--yellow)]" : "w-2.5 bg-[rgba(143,153,255,0.4)]"}`} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- notices ---------------- */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function Notices({ notices, isPending, isError }: { notices: Notice[]; isPending: boolean; isError: boolean }) {
  const [filter, setFilter] = useState<"all" | "pinned">("all");
  const [search, setSearch] = useState("");
  const visible = notices.filter((n) =>
    (filter === "all" || n.pinned) &&
    (n.title + " " + n.body).toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <section id="notices" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute left-[-10rem] top-24 h-96 w-96 rounded-full bg-[var(--accent)] opacity-20 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading index="05 · NOTICE BOARD" title="Latest from the school office" sub="Announcements for parents and students, published by the school." />
        <div className="mx-auto mt-14 max-w-3xl">
          {!isPending && !isError && notices.length > 0 && (
            <Reveal className="mb-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {(["all", "pinned"] as const).map((f) => (
                  <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                    className={`rounded-full px-5 py-2.5 font-mono text-xs font-black uppercase tracking-widest transition-all ${
                      filter === f ? "bg-[var(--accent)] text-white shadow-[0_8px_24px_rgba(27,35,216,0.55)]" : "border border-[var(--border)] text-[var(--dim)] hover:border-[var(--peri)] hover:text-white"
                    }`}>
                    {f === "all" ? `All (${notices.length})` : `Pinned (${notices.filter((n) => n.pinned).length})`}
                  </button>
                ))}
                <label className="sr-only" htmlFor="notice-search">Search notices</label>
                <input id="notice-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search notices…" className="field min-w-44 flex-1 !rounded-full font-mono text-sm" />
              </div>
            </Reveal>
          )}
          {isPending && (
            <div className="space-y-4" aria-label="Loading notices">
              {[0, 1].map((i) => (
                <div key={i} className="animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-7">
                  <div className="h-4 w-1/3 rounded bg-[rgba(143,153,255,0.25)]" />
                  <div className="mt-4 h-3 w-full rounded bg-[rgba(143,153,255,0.18)]" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-[rgba(143,153,255,0.18)]" />
                </div>
              ))}
            </div>
          )}
          {isError && (
            <p role="alert" className="rounded-[1.75rem] border border-[rgba(255,141,189,0.5)] bg-[rgba(255,141,189,0.08)] p-7 text-center">
              Notices could not be loaded right now. Please call the school office on{" "}
              <a href={PHONE_HREF} className="font-bold text-[var(--yellow)] underline">{PHONE_DISPLAY}</a>.
            </p>
          )}
          {!isPending && !isError && notices.length === 0 && (
            <Reveal>
              <div className="rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-9 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(143,153,255,0.12)] text-[var(--peri)]"><IconBell className="h-7 w-7" /></span>
                <h3 className="mt-5 text-xl font-extrabold">No notices published yet</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
                  Admissions are open. For any question, call the school office on{" "}
                  <a href={PHONE_HREF} className="font-bold text-[var(--yellow)] underline">{PHONE_DISPLAY}</a>{" "}
                  (Mon–Sat, 8 AM – 3 PM).
                </p>
              </div>
            </Reveal>
          )}
          {!isPending && !isError && notices.length > 0 && visible.length === 0 && (
            <p className="rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--dim)]">
              No notices match your search. Try a different word, or view all notices.
            </p>
          )}
          <div className="relative space-y-4 before:absolute before:bottom-4 before:left-[7px] before:top-4 before:w-px before:bg-gradient-to-b before:from-[var(--yellow)] before:via-[var(--peri)] before:to-transparent before:opacity-50">
            {visible.map((n, i) => (
              <Reveal key={n.id} delay={i * 90} className="relative pl-8">
                <span aria-hidden="true" className={`absolute left-0 top-8 h-4 w-4 rounded-full border-2 border-[var(--bg)] ${n.pinned ? "bg-[var(--yellow)] shadow-[0_0_14px_rgba(255,224,74,0.9)]" : "bg-[var(--peri)] shadow-[0_0_12px_rgba(143,153,255,0.8)]"}`} />
                <article {...tiltHandlers(4)} className="spot rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-7 transition-transform duration-200 ease-out">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {n.pinned && (
                      <span className="rounded-full bg-[var(--yellow)] px-3 py-1 font-mono text-[11px] font-black tracking-wider text-[#141038]">PINNED</span>
                    )}
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--dim)]">
                      <IconCalendar className="h-4 w-4" /> {formatDate(n.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-xl font-extrabold tracking-tight">{n.title}</h3>
                  <p className="mt-2 whitespace-pre-line leading-relaxed text-[var(--dim)]">{n.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- admissions ---------------- */
function Admissions() {
  const queryClient = useQueryClient();
  const [studentName, setStudentName] = useState("");
  const [classApplying, setClassApplying] = useState("");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState<number | null>(null);
  const [reference, setReference] = useState("");

  const submit = useMutation({
    mutationFn: () => api.submitEnquiry({ studentName: studentName.trim(), classApplying, parentName: parentName.trim(), phone: phone.trim(), message: message.trim(), consent, website }),
    onSuccess: ({ id, reference: ref }) => {
      setDoneId(id);
      setReference(ref);
      setError("");
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Something went wrong. Please try again or call the school."),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) { setError("Please enter the student's name."); return; }
    if (!classApplying) { setError("Please choose the class you are applying for."); return; }
    if (!parentName.trim()) { setError("Please enter the parent / guardian name."); return; }
    if (phone.replace(/\D/g, "").length < 10) { setError("Please enter a valid 10-digit mobile number."); return; }
    if (!consent) { setError("Please tick the consent box so the school can call you back."); return; }
    setError("");
    submit.mutate();
  };

  const reset = () => {
    setStudentName(""); setClassApplying(""); setParentName(""); setPhone(""); setMessage(""); setConsent(false); setDoneId(null); setReference(""); setError("");
  };

  const steps = [
    { n: "1", title: "Send an enquiry", text: "Fill the form here, or simply call the school office." },
    { n: "2", title: "We call you back", text: "The school office will contact you on your mobile number." },
    { n: "3", title: "Visit & complete admission", text: "Visit the campus at Bawli Saaj and the office will guide you through the rest." },
  ];

  return (
    <section id="admissions" className="relative scroll-mt-28 overflow-hidden py-20 sm:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-[var(--accent)] opacity-20 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="06 · ADMISSIONS"
          title={<>Admissions are <span className="shimmer">open</span></>}
          sub="Nursery to Class 12. Send an enquiry and the school office will call you back — or reach us directly on the phone."
        />
        <div className="mt-14 grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 110}>
                <div {...tiltHandlers(6)} className="spot flex gap-5 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-6 transition-transform duration-200 ease-out sm:p-7">
                  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-lg font-black text-white shadow-[0_10px_30px_rgba(27,35,216,0.55)]">{s.n}</span>
                  <div>
                    <h3 className="text-lg font-extrabold tracking-tight">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal delay={340}>
              <a href={PHONE_HREF} className="group flex items-center justify-between gap-4 rounded-[1.75rem] border border-[rgba(255,224,74,0.45)] bg-[rgba(255,224,74,0.07)] p-6 transition-colors hover:bg-[rgba(255,224,74,0.12)] sm:p-7">
                <span>
                  <span className="block font-mono text-[11px] font-bold tracking-[0.22em] text-[var(--yellow)]">PREFER TO TALK?</span>
                  <span className="mt-1.5 block text-2xl font-black tracking-tight">{PHONE_DISPLAY}</span>
                  <span className="mt-1 block text-sm text-[var(--dim)]">Mon–Sat · 8 AM – 3 PM</span>
                </span>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--yellow)] text-[#141038] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                  <IconPhone className="h-6 w-6" />
                </span>
              </a>
            </Reveal>
          </div>

          <Reveal delay={140}>
            <div className="spot relative overflow-hidden rounded-[2rem] border border-[rgba(255,224,74,0.45)] bg-[var(--surface)] p-7 shadow-[0_0_60px_rgba(255,224,74,0.14),0_30px_80px_rgba(7,8,24,0.6)] sm:p-9">
              <div aria-hidden="true" className="spin-slow pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-dashed border-[rgba(255,224,74,0.4)]" />
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--accent)] opacity-30 blur-[70px]" />
              {doneId !== null ? (
                <div className="pop-in relative py-8 text-center" role="status">
                  <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[rgba(255,224,74,0.14)] text-[var(--yellow)]">
                    <IconCheck className="h-10 w-10" />
                  </span>
                  <h3 className="mt-6 text-2xl font-extrabold tracking-tight">Enquiry received!</h3>
                  <p className="mx-auto mt-3 max-w-sm leading-relaxed text-[var(--dim)]">
                    Thank you, {parentName.split(" ")[0] || "parent"}. The school office will call{" "}
                    <span className="font-bold text-[var(--text)]">{phone}</span> about admission for{" "}
                    <span className="font-bold text-[var(--text)]">{studentName}</span> in {classApplying}.
                  </p>
                  <p className="mt-4 font-mono text-sm font-bold tracking-widest text-[var(--yellow)]">{reference || enquiryRef(doneId)}</p>
                  <p className="mt-1 text-xs text-[var(--dim)]">Keep this reference number for your enquiry.</p>
                  <button type="button" onClick={reset}
                    className="mt-7 rounded-full border border-[var(--border)] px-6 py-3 font-bold transition-colors hover:border-[var(--peri)]">
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="relative">
                  <h3 className="text-2xl font-extrabold tracking-tight">Admission enquiry</h3>
                  <p className="mt-1.5 text-sm text-[var(--dim)]">Takes less than a minute. The school office will call you back.</p>
                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="student-name" className="mb-1.5 block text-sm font-bold">Student name *</label>
                      <input id="student-name" {...FIELDS.submitEnquiry.studentName} className="field" placeholder="e.g. Ayaan Bhatti"
                        value={studentName} onChange={(e) => setStudentName(e.target.value)} autoComplete="off" />
                    </div>
                    <div>
                      <label htmlFor="class-applying" className="mb-1.5 block text-sm font-bold">Class applying for *</label>
                      <select id="class-applying" required className="field" value={classApplying} onChange={(e) => setClassApplying(e.target.value)}>
                        <option value="" disabled>Choose a class</option>
                        {CLASS_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="parent-name" className="mb-1.5 block text-sm font-bold">Parent / guardian name *</label>
                      <input id="parent-name" {...FIELDS.submitEnquiry.parentName} className="field" placeholder="Your full name"
                        value={parentName} onChange={(e) => setParentName(e.target.value)} autoComplete="name" />
                    </div>
                    <div>
                      <label htmlFor="parent-phone" className="mb-1.5 block text-sm font-bold">Mobile number *</label>
                      <input id="parent-phone" {...FIELDS.submitEnquiry.phone} type="tel" inputMode="tel" className="field" placeholder="10-digit mobile number"
                        value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="enquiry-message" className="mb-1.5 block text-sm font-bold">Message <span className="font-normal text-[var(--dim)]">(optional)</span></label>
                      <textarea id="enquiry-message" {...FIELDS.submitEnquiry.message} className="field resize-none" rows={3}
                        placeholder="Anything you want to ask the school office?"
                        value={message} onChange={(e) => setMessage(e.target.value)} />
                    </div>
                  </div>
                  {/* honeypot — hidden from parents, catches bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
                    <label htmlFor="website-field">Website</label>
                    <input id="website-field" {...FIELDS.submitEnquiry.website} type="text" tabIndex={-1} autoComplete="off"
                      value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </div>
                  <label htmlFor="consent" className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[var(--dim)]">
                    <input id="consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#ffe04a]" />
                    <span>I agree that EMPHSS Bawli may call me on this number about admission. Only the details above are collected — nothing more about my child.</span>
                  </label>
                  {error && (
                    <p role="alert" className="mt-4 rounded-2xl border border-[rgba(255,141,189,0.55)] bg-[rgba(255,141,189,0.1)] px-4 py-3 text-sm font-semibold text-[#ffc4dc]">
                      {error}
                    </p>
                  )}
                  <button type="submit" disabled={submit.isPending}
                    className="glow-cta mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--yellow)] px-7 py-4 text-base font-extrabold text-[#141038] transition-all hover:bg-[#ffec7a] disabled:cursor-not-allowed disabled:opacity-60">
                    {submit.isPending ? "Sending your enquiry…" : <>Send enquiry <IconArrow className="h-5 w-5" /></>}
                  </button>
                  <p className="mt-3.5 text-center text-xs text-[var(--dim)]">Your details go only to the school office, for admission follow-up.</p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------- contact ---------------- */
function Contact() {
  const cards = [
    { icon: IconPin, color: "text-[var(--pink)]", title: "Visit us", lines: ["English Medium Public Higher Secondary School", ADDRESS] },
    { icon: IconPhone, color: "text-[var(--yellow)]", title: "Call the office", lines: [PHONE_DISPLAY, "Admissions & general enquiries"], href: PHONE_HREF, linkLabel: `Call ${PHONE_DISPLAY}` },
    { icon: IconClock, color: "text-[var(--peri)]", title: "School hours", lines: ["Monday to Saturday", "8 AM – 3 PM"] },
    { icon: IconBuilding, color: "text-[var(--pink)]", title: "Campuses", lines: ["Main Campus — Classes 5–12", "New Campus — Nursery to Class 5"] },
  ];
  return (
    <section id="contact" className="relative scroll-mt-28 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading index="07 · CONTACT" title="Come and see the school" sub="The best way to know EMPHSS Bawli is to visit. We would be glad to show you around." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c, i) => {
            const inner = (
              <>
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(143,153,255,0.1)] ${c.color}`}><c.icon className="h-7 w-7" /></span>
                <h3 className="mt-5 text-lg font-extrabold tracking-tight">{c.title}</h3>
                {c.lines.map((l) => <p key={l} className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{l}</p>)}
              </>
            );
            return (
              <Reveal key={c.title} delay={i * 100}>
                {c.href ? (
                  <a href={c.href} aria-label={c.linkLabel} className="spot block h-full rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-7 transition-colors hover:border-[rgba(255,224,74,0.55)]">{inner}</a>
                ) : (
                  <article {...tiltHandlers(7)} className="spot h-full rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-7 transition-transform duration-200 ease-out">{inner}</article>
                )}
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-[var(--border)]">
            <img src={buildingWide} alt="EMPHSS Bawli school building surrounded by green trees" loading="lazy" className="h-72 w-full object-cover sm:h-96" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[rgba(7,8,24,0.88)] via-[rgba(7,8,24,0.45)] to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-center p-7 sm:p-12">
              <p className="font-mono text-xs font-bold tracking-[0.28em] text-[var(--yellow)]">ADMISSIONS OPEN</p>
              <h3 className="mt-3 max-w-md text-3xl font-black leading-tight tracking-tight sm:text-4xl">Give your child the EMPHSS start.</h3>
              <div className="mt-6 flex flex-wrap gap-3">
                <Magnetic href="#admissions" className="rounded-full bg-[var(--yellow)] px-6 py-3 font-extrabold text-[#141038] hover:bg-[#ffec7a]">
                  Apply now <IconArrow className="h-5 w-5" />
                </Magnetic>
                <Magnetic href={PHONE_HREF} ariaLabel={`Call the school on ${PHONE_DISPLAY}`} className="rounded-full border border-[rgba(255,255,255,0.35)] bg-[rgba(7,8,24,0.55)] px-6 py-3 font-bold text-white backdrop-blur hover:border-white">
                  <IconPhone className="h-5 w-5" /> {PHONE_DISPLAY}
                </Magnetic>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- owner admin ---------------- */
function Admin({ enquiries, notices, admissionsYear }: { enquiries: Enquiry[]; notices: Notice[]; admissionsYear: string }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [noticeError, setNoticeError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const [yearInput, setYearInput] = useState(admissionsYear);
  const [yearSaved, setYearSaved] = useState(false);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin"] });
    void queryClient.invalidateQueries({ queryKey: ["notices"] });
    void queryClient.invalidateQueries({ queryKey: ["settings"] });
  };
  const saveYear = useMutation({
    mutationFn: () => api.updateAdmissionsYear({ admissionsYear: yearInput.trim() }),
    onSuccess: () => { setYearSaved(true); invalidate(); },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not save the admissions year."),
  });
  const setStatus = useMutation({
    mutationFn: (args: { id: number; status: Enquiry["status"] }) => api.updateEnquiryStatus(args),
    onSuccess: invalidate,
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not update the enquiry."),
  });
  const removeEnquiry = useMutation({
    mutationFn: (id: number) => api.deleteEnquiry({ id }),
    onSuccess: () => { setConfirmDelete(null); invalidate(); },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not delete the enquiry."),
  });
  const addNotice = useMutation({
    mutationFn: () => api.addNotice({ title: title.trim(), body: body.trim(), pinned }),
    onSuccess: () => { setTitle(""); setBody(""); setPinned(false); setNoticeError(""); invalidate(); },
    onError: (e) => setNoticeError(e instanceof Error ? e.message : "Could not publish the notice."),
  });
  const removeNotice = useMutation({
    mutationFn: (id: number) => api.deleteNotice({ id }),
    onSuccess: invalidate,
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not delete the notice."),
  });

  const onAddNotice = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setNoticeError("Please enter a notice title."); return; }
    if (!body.trim()) { setNoticeError("Please enter the notice details."); return; }
    setNoticeError("");
    addNotice.mutate();
  };

  const counts = {
    total: enquiries.length,
    fresh: enquiries.filter((e) => e.status === "new").length,
    contacted: enquiries.filter((e) => e.status === "contacted").length,
    done: enquiries.filter((e) => e.status === "done").length,
  };

  return (
    <section id="admin" className="relative scroll-mt-28 border-t border-[var(--border)] bg-[rgba(16,18,46,0.5)] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-[0_10px_30px_rgba(27,35,216,0.55)]"><IconShield className="h-7 w-7" /></span>
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">School office</h2>
              <p className="mt-0.5 text-sm text-[var(--dim)]">Owner-only — admission enquiries and the notice board. Parents never see this section.</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total enquiries", counts.total, "text-[var(--peri)]"],
            ["New", counts.fresh, "text-[var(--yellow)]"],
            ["Contacted", counts.contacted, "text-[var(--pink)]"],
            ["Done", counts.done, "text-emerald-300"],
          ].map(([label, value, color]) => (
            <div key={label as string} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-5 text-center">
              <p className={`text-3xl font-black ${color as string}`}>{value as number}</p>
              <p className="mt-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dim)]">{label as string}</p>
            </div>
          ))}
        </div>

        <form
          className="mt-6 flex flex-wrap items-end gap-3 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-6"
          onSubmit={(e) => { e.preventDefault(); if (yearInput.trim().length >= 4) { setYearSaved(false); saveYear.mutate(); } }}
        >
          <div className="min-w-52 flex-1">
            <label htmlFor="admissions-year" className="mb-1.5 block text-sm font-bold">Admissions session year (office record only)</label>
            <input id="admissions-year" {...FIELDS.updateAdmissionsYear.admissionsYear} className="field font-mono"
              placeholder="2026–27" value={yearInput} onChange={(e) => { setYearInput(e.target.value); setYearSaved(false); }} />
            <p className="mt-1.5 text-xs text-[var(--dim)]">Stored session year: <span className="font-mono font-bold text-[var(--yellow)]">{admissionsYear}</span>. The public website shows only “Admissions Open” without a year; this is kept for office reference.</p>
          </div>
          <button type="submit" disabled={saveYear.isPending}
            className="rounded-full bg-[var(--yellow)] px-6 py-3 font-extrabold text-[#141038] transition-colors hover:bg-[#ffec7a] disabled:opacity-60">
            {saveYear.isPending ? "Saving…" : "Save year"}
          </button>
          {yearSaved && <p role="status" className="w-full text-sm font-bold text-emerald-300">Saved — session year updated for office records. The website shows only “Admissions Open”.</p>}
        </form>

        {actionError && <p role="alert" className="mt-5 rounded-2xl border border-[rgba(255,141,189,0.55)] bg-[rgba(255,141,189,0.1)] px-4 py-3 text-sm font-semibold text-[#ffc4dc]">{actionError}</p>}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h3 className="text-xl font-extrabold tracking-tight">Admission enquiries</h3>
            {enquiries.length === 0 ? (
              <p className="mt-4 rounded-[1.75rem] border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--dim)]">
                No enquiries yet. When a parent submits the admission form, it will appear here instantly.
              </p>
            ) : (
              <ul className="mt-4 space-y-3.5">
                {enquiries.map((e) => (
                  <li key={e.id} className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-lg font-extrabold">{e.studentName} <span className="ml-1 rounded-full bg-[rgba(143,153,255,0.15)] px-2.5 py-0.5 align-middle font-mono text-[11px] font-bold text-[var(--peri)]">{e.classApplying}</span></p>
                        <p className="mt-1 text-sm text-[var(--dim)]">Parent: {e.parentName} · {formatDate(e.createdAt)} · <span className="font-mono font-bold text-[var(--peri)]">{enquiryRef(e.id)}</span></p>
                        <a href={`tel:${e.phone.replace(/[\s-]/g, "")}`} className="mt-1 inline-flex items-center gap-1.5 font-bold text-[var(--yellow)] hover:underline">
                          <IconPhone className="h-4 w-4" /> {e.phone}
                        </a>
                        {e.message && <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">“{e.message}”</p>}
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-black uppercase tracking-wider ${
                        e.status === "new" ? "bg-[var(--yellow)] text-[#141038]" : e.status === "contacted" ? "bg-[rgba(255,141,189,0.2)] text-[var(--pink)]" : "bg-[rgba(110,231,183,0.18)] text-emerald-300"
                      }`}>{e.status}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <label htmlFor={`status-${e.id}`} className="text-sm font-semibold text-[var(--dim)]">Status</label>
                      <select id={`status-${e.id}`} value={e.status} disabled={setStatus.isPending}
                        onChange={(ev) => setStatus.mutate({ id: e.id, status: ev.target.value as Enquiry["status"] })}
                        className="rounded-full border border-[var(--border)] bg-[rgba(7,8,24,0.65)] px-3.5 py-2 text-sm font-bold outline-none focus:border-[var(--peri)]">
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="done">Done</option>
                      </select>
                      {confirmDelete === e.id ? (
                        <>
                          <button type="button" onClick={() => removeEnquiry.mutate(e.id)} disabled={removeEnquiry.isPending}
                            className="rounded-full bg-red-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-red-400 disabled:opacity-60">
                            Confirm delete
                          </button>
                          <button type="button" onClick={() => setConfirmDelete(null)}
                            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-bold hover:border-[var(--peri)]">
                            Keep
                          </button>
                        </>
                      ) : (
                        <button type="button" aria-label={`Delete enquiry for ${e.studentName}`} onClick={() => setConfirmDelete(e.id)}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-bold text-[var(--dim)] transition-colors hover:border-red-400 hover:text-red-300">
                          <IconTrash className="h-4 w-4" /> Delete
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="text-xl font-extrabold tracking-tight">Publish a notice</h3>
            <form onSubmit={onAddNotice} noValidate className="mt-4 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-6">
              <label htmlFor="notice-title" className="mb-1.5 block text-sm font-bold">Notice title *</label>
              <input id="notice-title" {...FIELDS.addNotice.title} className="field" placeholder="e.g. Admissions Open"
                value={title} onChange={(e) => setTitle(e.target.value)} />
              <label htmlFor="notice-body" className="mb-1.5 mt-4 block text-sm font-bold">Notice details *</label>
              <textarea id="notice-body" {...FIELDS.addNotice.body} className="field resize-none" rows={4}
                placeholder="Write the full notice for parents and students…"
                value={body} onChange={(e) => setBody(e.target.value)} />
              <label htmlFor="notice-pinned" className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
                <input id="notice-pinned" type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[#ffe04a]" />
                Pin this notice at the top
              </label>
              {noticeError && <p role="alert" className="mt-4 rounded-2xl border border-[rgba(255,141,189,0.55)] bg-[rgba(255,141,189,0.1)] px-4 py-3 text-sm font-semibold text-[#ffc4dc]">{noticeError}</p>}
              <button type="submit" disabled={addNotice.isPending}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 font-extrabold text-white transition-colors hover:bg-[#2a33e8] disabled:opacity-60">
                <IconBell className="h-5 w-5" /> {addNotice.isPending ? "Publishing…" : "Publish notice"}
              </button>
            </form>

            {notices.length > 0 && (
              <>
                <h3 className="mt-8 text-xl font-extrabold tracking-tight">Published notices</h3>
                <ul className="mt-4 space-y-3">
                  {notices.map((n) => (
                    <li key={n.id} className="flex items-center justify-between gap-3 rounded-[1.25rem] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
                      <span className="min-w-0">
                        <span className="block truncate font-bold">{n.title}</span>
                        <span className="block text-xs text-[var(--dim)]">{formatDate(n.createdAt)}{n.pinned ? " · Pinned" : ""}</span>
                      </span>
                      <button type="button" aria-label={`Delete notice: ${n.title}`} onClick={() => removeNotice.mutate(n.id)} disabled={removeNotice.isPending}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--dim)] transition-colors hover:border-red-400 hover:text-red-300 disabled:opacity-60">
                        <IconTrash className="h-4.5 w-4.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- depth gauge + ripple divider ---------------- */
const DEPTH_LEVELS = ["NURSERY", "CLASS 5", "CLASS 8", "CLASS 10", "CLASS 12"];
function DepthGauge() {
  const [depth, setDepth] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = getScrollMax();
        setDepth(max > 0 ? Math.min(1, getScrollTop() / max) : 0);
      });
    };
    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => { document.removeEventListener("scroll", onScroll, { capture: true }); cancelAnimationFrame(raf); };
  }, []);
  const active = Math.min(DEPTH_LEVELS.length - 1, Math.floor(depth * DEPTH_LEVELS.length));
  return (
    <div aria-hidden="true" className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex">
      <span className="font-mono text-[9px] font-bold tracking-[0.25em] text-[rgba(143,153,255,0.8)] [writing-mode:vertical-rl]">DEPTH</span>
      <div className="relative h-44 w-1 overflow-hidden rounded-full bg-[rgba(143,153,255,0.2)]">
        <div className="absolute left-0 top-0 w-full rounded-full bg-gradient-to-b from-[var(--peri)] via-[var(--pink)] to-[var(--yellow)] shadow-[0_0_12px_rgba(255,224,74,0.7)] transition-[height] duration-150"
          style={{ height: `${Math.max(4, depth * 100)}%` }} />
      </div>
      <span className="rounded-full border border-[var(--border)] bg-[rgba(7,8,24,0.8)] px-2 py-1 font-mono text-[9px] font-black tracking-widest text-[var(--yellow)] backdrop-blur">
        {DEPTH_LEVELS[active]}
      </span>
    </div>
  );
}

function RippleDivider() {
  return (
    <div aria-hidden="true" className="relative mx-auto max-w-7xl px-4 sm:px-6">
      <svg viewBox="0 0 1200 36" preserveAspectRatio="none" className="h-9 w-full opacity-60">
        <path d="M0 18 Q 75 2, 150 18 T 300 18 T 450 18 T 600 18 T 750 18 T 900 18 T 1050 18 T 1200 18" fill="none" stroke="#8f99ff" strokeWidth="1.6" />
        <path d="M0 24 Q 75 10, 150 24 T 300 24 T 450 24 T 600 24 T 750 24 T 900 24 T 1050 24 T 1200 24" fill="none" stroke="#ff8dbd" strokeWidth="1.2" opacity="0.7" />
        <circle cx="600" cy="18" r="4" fill="#ffe04a" />
      </svg>
    </div>
  );
}

/* ---------------- footer glowing-card wave ---------------- */
function FooterWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    let visible = true;
    type WaveCard = { x: number; row: number; w: number; color: string; phase: number; speed: number; rot: number; alpha: number };
    let cards: WaveCard[] = [];
    const build = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Dense wave on phones too — footer is never flat, never sparse.
      const perRow = w < 640 ? 22 : 34;
      cards = [];
      for (let row = 0; row < 4; row++) {
        for (let i = 0; i < perRow; i++) {
          cards.push({
            x: (i + Math.random() * 0.7) / perRow,
            row,
            w: 16 + Math.random() * 28,
            color: PALETTE[(i + row * 2) % PALETTE.length] ?? "#a5adff",
            phase: Math.random() * Math.PI * 2,
            speed: 0.7 + Math.random() * 0.9,
            rot: (Math.random() - 0.5) * 0.8,
            alpha: 0.55 + Math.random() * 0.45,
          });
        }
      }
    };
    const draw = (now: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const time = now / 1000;
      for (const c of cards) {
        const baseY = h * (0.2 + c.row * 0.21);
        // Leher: each card rides a travelling sine wave, rows offset in
        // phase, bobbing and tilting continuously — never flat.
        const wave = reduced ? Math.sin(c.x * Math.PI * 4 + c.row * 1.1) * (16 + c.row * 6)
          : Math.sin(c.x * Math.PI * 4 + time * 1.7 + c.row * 1.1) * (16 + c.row * 6);
        const bob = reduced ? 0 : Math.sin(time * c.speed + c.phase) * 9;
        const rot = c.rot + (reduced ? 0 : Math.sin(time * 0.85 + c.phase) * 0.18);
        drawGlowCard(ctx, c.color, c.x * w, baseY + wave + bob, c.w, rot, c.alpha);
      }
    };
    const loop = (now: number) => {
      if (!running) return;
      if (visible && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };
    build();
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(() => { build(); if (reduced) draw(performance.now()); });
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; }, { threshold: 0 });
    io.observe(canvas);
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
}

/* ---------------- footer ---------------- */
function Footer({ isOwner }: { isOwner: boolean }) {
  return (
    <footer className="border-t border-[var(--border)] bg-[#05061a]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] font-black text-white">E</span>
            <span>
              <span className="block font-extrabold leading-tight">English Medium Public Higher Secondary School</span>
              <span className="block font-mono text-[11px] tracking-[0.22em] text-[var(--peri)]">BAWLI SAAJ · EST. 2002</span>
            </span>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
            “Education for Excellence” — Nursery to Class 12 under JKBOSE at {ADDRESS}.
          </p>
          <p className="mt-4 text-sm text-[var(--dim)]">
            Owner / Principal: <span className="font-bold text-[var(--text)]">Ahtasham Bhatti</span>
            <br />
            School Incharge: <span className="font-bold text-[var(--text)]">Khalid Latief</span>
          </p>
        </div>
        <nav aria-label="Footer">
          <h3 className="font-mono text-xs font-bold tracking-[0.25em] text-[var(--peri)]">EXPLORE</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm font-semibold md:grid-cols-1">
            {NAV.map(([label, href]) => (
              <li key={href}><a href={href} className="text-[var(--dim)] transition-colors hover:text-[var(--yellow)]">{label}</a></li>
            ))}
            {isOwner && <li><a href="#admin" className="text-[var(--dim)] transition-colors hover:text-[var(--yellow)]">School office</a></li>}
          </ul>
        </nav>
        <div>
          <h3 className="font-mono text-xs font-bold tracking-[0.25em] text-[var(--peri)]">CONTACT</h3>
          <ul className="mt-4 space-y-3 text-sm text-[var(--dim)]">
            <li className="flex gap-2.5"><IconPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--pink)]" /> {ADDRESS}</li>
            <li>
              <a href={PHONE_HREF} className="flex gap-2.5 font-bold text-[var(--text)] hover:text-[var(--yellow)]">
                <IconPhone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--yellow)]" /> {PHONE_DISPLAY}
              </a>
            </li>
            <li className="flex gap-2.5"><IconClock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--peri)]" /> Mon–Sat · 8 AM – 3 PM</li>
            <li>
              <a href="https://emphss.netlify.app" target="_blank" rel="noreferrer" className="font-semibold text-[var(--peri)] underline-offset-4 hover:underline">
                emphss.netlify.app
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="relative overflow-hidden px-2 pb-10 pt-6">
        {/* glowing cards floating in waves — footer is never flat */}
        <FooterWave />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_50%_45%,rgba(5,6,26,0.42),transparent_75%)]" />
        <p aria-hidden="true" className="shimmer relative select-none text-center text-[13.5vw] font-black leading-[0.85] tracking-tight opacity-90 lg:text-[10rem]">EMPHSS</p>
        <p aria-hidden="true" className="relative mt-2 text-center font-mono text-[11px] font-bold tracking-[0.6em] text-[var(--peri)]">B A W L I · S A A J · E S T . 2 0 0 2</p>
      </div>
      <div className="border-t border-[rgba(143,153,255,0.14)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[var(--dim)] sm:px-6">
          <p>© {new Date().getFullYear()} EMPHSS Bawli Saaj. All rights reserved.</p>
          <details className="max-w-md">
            <summary className="cursor-pointer font-semibold text-[var(--peri)]">How this design was chosen</summary>
            <p className="mt-2 leading-relaxed">
              Claude, ChatGPT and Gemini design directions were consulted and compared:
              Claude's stepwell (bawli) journey was the most unique and local, ChatGPT's
              universe-of-learning the most premium, Gemini's stage clusters the most
              practical. This site combines all three — stepwell tiers of glowing cards,
              orbital rings and constellations, stage clusters with a timeline, and calm
              readable sections for parents. The stepwell is a design motif, not a claim
              about the town name's origin. Full comparison in DESIGN_NOTES.md.
            </p>
          </details>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- app shell ---------------- */
export function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  const noticesQuery = useQuery({ queryKey: ["notices"], queryFn: () => api.listNotices({}) });
  const adminQuery = useQuery({ queryKey: ["admin"], queryFn: () => api.adminData({}) });
  const settingsQuery = useQuery({ queryKey: ["settings"], queryFn: () => api.getSettings({}) });
  const notices = noticesQuery.data?.notices ?? [];
  const isOwner = adminQuery.data?.isOwner ?? false;
  const admissionsYear = settingsQuery.data?.admissionsYear || "2026–27";

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = getScrollMax();
        const p = max > 0 ? Math.min(1, getScrollTop() / max) : 0;
        if (progressRef.current) progressRef.current.style.width = `${p * 100}%`;
        setShowTop(getScrollTop() > 900);
      });
    };
    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => { document.removeEventListener("scroll", onScroll, { capture: true }); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] font-sans text-[var(--text)] antialiased">
      <div id="scroll-progress" ref={progressRef} aria-hidden="true" />

      <header className="sticky top-0 z-50 px-3 pt-safe sm:px-5">
        <div className="mx-auto mt-3 flex max-w-7xl items-center justify-between gap-3 rounded-full border border-[rgba(143,153,255,0.3)] bg-[rgba(7,8,24,0.78)] py-2.5 pl-3 pr-2.5 shadow-[0_18px_50px_rgba(7,8,24,0.65)] backdrop-blur-xl sm:pl-4">
          <a href="#home" className="flex min-w-0 items-center gap-3" aria-label="EMPHSS Bawli — back to top">
            <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)] text-lg font-black text-white shadow-[0_8px_24px_rgba(27,35,216,0.6)]">E</span>
            <span className="min-w-0">
              <span className="block truncate font-extrabold leading-tight tracking-tight">EMPHSS Bawli</span>
              <span className="block truncate font-mono text-[10px] tracking-[0.2em] text-[var(--peri)]">EDUCATION FOR EXCELLENCE</span>
            </span>
          </a>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="rounded-full px-2.5 py-2 text-sm font-semibold text-[var(--dim)] transition-colors hover:bg-[rgba(143,153,255,0.12)] hover:text-white 2xl:px-3.5">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <a href={PHONE_HREF} aria-label={`Call the school on ${PHONE_DISPLAY}`}
              className="hidden items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-bold transition-colors hover:border-[var(--peri)] min-[1500px]:inline-flex">
              <IconPhone className="h-4 w-4 text-[var(--yellow)]" /> {PHONE_DISPLAY}
            </a>
            <a href="#admissions" className="hidden rounded-full bg-[var(--yellow)] px-5 py-2.5 text-sm font-extrabold text-[#141038] transition-colors hover:bg-[#ffec7a] sm:inline-flex">
              Apply Now
            </a>
            <button type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] lg:hidden">
              {menuOpen ? <IconX className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile" className="pop-in mx-auto mt-2 max-w-7xl rounded-[1.75rem] border border-[rgba(143,153,255,0.3)] bg-[rgba(7,8,24,0.94)] px-4 pb-5 pt-4 shadow-2xl backdrop-blur-xl lg:hidden">
            <ul className="grid grid-cols-2 gap-2">
              {NAV.map(([label, href]) => (
                <li key={href}>
                  <a href={href} onClick={() => setMenuOpen(false)}
                    className="block rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-bold transition-colors hover:border-[var(--peri)]">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={PHONE_HREF} onClick={() => setMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-[var(--yellow)] px-4 py-3.5 font-extrabold text-[#141038]">
              <IconPhone className="h-5 w-5" /> Call {PHONE_DISPLAY}
            </a>
          </nav>
        )}
      </header>

      <DepthGauge />
      <main>
        <Hero />
        <Marquee />
        <Stats />
        <RippleDivider />
        <About />
        <Academics />
        <RippleDivider />
        <Facilities />
        <Gallery />
        <Notices notices={notices} isPending={noticesQuery.isPending} isError={noticesQuery.isError} />
        <Admissions />
        <Contact />
        {isOwner && <Admin enquiries={adminQuery.data?.enquiries ?? []} notices={notices} admissionsYear={admissionsYear} />}
      </main>

      <Footer isOwner={isOwner} />
      <div aria-hidden="true" className="h-[4.5rem] md:hidden" />

      {/* mobile bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(143,153,255,0.2)] bg-[rgba(7,8,24,0.9)] pb-safe backdrop-blur-xl md:hidden">
        <div className="grid grid-cols-3 gap-2 px-3 py-2.5">
          <a href={PHONE_HREF} aria-label={`Call the school on ${PHONE_DISPLAY}`}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[var(--border)] py-3 text-sm font-extrabold">
            <IconPhone className="h-4.5 w-4.5 text-[var(--yellow)]" /> Call
          </a>
          <a href={WHATSAPP_HREF} target="_blank" rel="noreferrer" aria-label="Message the school on WhatsApp"
            className="flex items-center justify-center gap-1.5 rounded-full border border-[rgba(110,231,183,0.5)] bg-[rgba(110,231,183,0.1)] py-3 text-sm font-extrabold text-emerald-300">
            <Svg className="h-4.5 w-4.5"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" /></Svg> WhatsApp
          </a>
          <a href="#admissions" className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--yellow)] py-3 text-sm font-extrabold text-[#141038]">
            Enquire <IconArrow className="h-4.5 w-4.5" />
          </a>
        </div>
      </div>

      {showTop && (
        <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="pop-in fixed bottom-safe-offset-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface2)] shadow-xl transition-colors hover:border-[var(--peri)] md:bottom-safe-offset-6">
          <Svg className="h-5 w-5"><path d="M12 19V5M6 11l6-6 6 6" /></Svg>
        </button>
      )}
    </div>
  );
}
