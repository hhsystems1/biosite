import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import Stars from "../templates/Stars";
import { Arrow, useLite } from "../shared";
import { stephen } from "../people/stephen";
import { shayne } from "../people/shayne";
import { hhs } from "../people/hhs";
import type { BioPage } from "../types";
import { linkLabel } from "../config";
import ChatWidget from "../chat/ChatWidget";
import { LivePhone } from "../build/Builder";
import { emptyDraft, shrinkImage, PALETTES, type Draft } from "../build/draft";
import { LANDING_TOPICS, MONKEY, HHS_WHATSAPP } from "../chat/scripts";

// The page that sells link-in-bio pages. HHS's own look: deep space, light metal headings, glass, lots of room.
// Walks visitors down: what an avatar page is, what it does, real examples, the looks, how it works, start.
// Phones are pictures only; nothing on this page sends people away except into the builder.
// Each section is kept simple: a heading, a line or two, checkmarks, one button, one picture.

const LOOKS: { id: "orbit" | "guide"; name: string; p: BioPage; other: string; line: string; feel: string }[] = [
  { id: "orbit", name: "Orbit", p: stephen, other: "/stephen/guide/", feel: "You in the middle, what you do circling you.",
    line: "When people come to you for a few different things, they see all of it around you at once, then reach you with one tap." },
  { id: "guide", name: "Guide", p: shayne, other: "/shayne/orbit/", feel: "Your free guide first, then what you sell.",
    line: "When people need to learn before they buy, your guide leads the page and walks them down to the right product." },
];

// Top bar: brand on the left and a menu button, nothing else (SITE-STANDARDS, Dec 22). The bar is fully solid.
const MENU = [
  { href: "#avatar", label: "What it is" }, { href: "#demo", label: "Try the demo" }, { href: "#what", label: "What it does" }, { href: "#examples", label: "Real examples" },
  { href: "#looks", label: "Looks" }, { href: "#how", label: "How it works" }, { href: "#ways", label: "Pricing" },
];
function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[.08] bg-[#05061a]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="#top" onClick={() => setOpen(false)} className="flex items-center gap-2.5" aria-label="Helping Hands Systems"><img src="/media/stephen/logo.webp" alt="" width={32} height={32} className="h-8 w-8" /><span className="text-[14px] font-semibold tracking-tight sm:text-[15px]">Helping Hands Systems</span></a>
        <button type="button" aria-expanded={open} aria-controls="l-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((x) => !x)}
          className="grid h-11 w-11 place-items-center rounded-full text-white/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,.14)] hover:bg-white/[.06]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="l-menu" aria-label="Page sections" className="h-[calc(100dvh-64px)] overflow-y-auto border-t border-white/[.08] bg-[#05061a]">
          <ul className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6">
            {MENU.map((m) => (
              <li key={m.href}><a href={m.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3.5 text-[17px] font-medium text-white/85 hover:bg-white/[.05] hover:text-white">{m.label}</a></li>
            ))}
            <li className="px-3 pb-2 pt-3"><a href="#chat" onClick={() => setOpen(false)} className="l-btn l-btn-primary w-full sm:w-auto">Get mine built <Arrow /></a></li>
          </ul>
        </nav>
      )}
    </header>
  );
}

// A phone showing a real page: a picture of its first screen, taken from the live page.
// It's a picture only, not a link, so visitors stay on this page. The way forward is the Build my page button.
const SHOTS: Record<string, string> = {
  "/stephen/": "/media/posters/stephen-3.webp", "/stephen/guide/": "/media/posters/stephen-guide.webp",
  "/shayne/": "/media/posters/shayne.webp", "/shayne/orbit/": "/media/posters/shayne-orbit.webp",
};
// Screen recordings of each example page loading and scrolling, made in the
// browser at phone size (see WORKLOG Dec 18). Muted, looping, not clickable.
const VIDEOS: Record<string, { mp4: string; ms: number; poster: string }> = {
  "/hhs/": { mp4: "/media/videos/hhs.mp4", ms: 6500, poster: "/media/posters/hhs-rec.webp" },
  "/stephen/": { mp4: "/media/videos/stephen.mp4", ms: 7300, poster: "/media/posters/stephen-rec.webp" },
  "/stephen/guide/": { mp4: "/media/videos/stephen-guide.mp4", ms: 7900, poster: "/media/posters/stephen-guide-rec.webp" },
  "/shayne/": { mp4: "/media/videos/shayne.mp4", ms: 9800, poster: "/media/posters/shayne-rec.webp" },
  "/shayne/orbit/": { mp4: "/media/videos/shayne-orbit.mp4", ms: 7300, poster: "/media/posters/shayne-orbit-rec.webp" },
};
function PhoneVideo({ mp4, poster, active = true, onLoop }: { mp4: string; poster: string; active?: boolean; onLoop?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const loopCb = useRef(onLoop);
  loopCb.current = onLoop;
  // Tell the rotator when a recording has played through once (the time jumps back to the start).
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let last = 0;
    const tick = () => { if (v.currentTime + 0.5 < last) loopCb.current?.(); last = v.currentTime; };
    v.addEventListener("timeupdate", tick);
    return () => v.removeEventListener("timeupdate", tick);
  }, [mp4]);
  const [still, setStill] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    // Only play while the phone is on screen, so several phones don't all run at once.
    // A phone that is hidden behind another (the examples rotator) waits at the start.
    if (!active) { v.pause(); v.currentTime = 0; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.muted = true; v.play().catch(() => setStill(true)); } else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [mp4, active]);
  if (still) return <img src={poster} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />;
  return (
    <>
    <img src={poster} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />
    <video key={mp4} ref={ref} src={mp4} poster={poster} muted loop playsInline preload="metadata" disablePictureInPicture
      aria-hidden="true" tabIndex={-1} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />
    </>
  );
}
// A real-looking phone: metal edge, black bezel, side buttons, the camera island, a little glass glare
// and a soft shadow under it. The frame is drawn once; rotators swap only what's on its screen,
// so two phones never sit on top of each other.
function PhoneFrame({ label, className = "", tilt = false, children }: { label: string; className?: string; tilt?: boolean; children: React.ReactNode }) {
  return (
    <div role="img" aria-label={label} className={`relative select-none ${tilt ? "[perspective:1600px]" : ""} ${className}`}>
      <div className={`relative ${tilt ? "md:[transform:rotateY(-9deg)_rotateX(3deg)] md:[transform-style:preserve-3d]" : ""}`}>
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-7 left-[10%] right-[10%] h-10 rounded-[50%] bg-black/80 blur-2xl" />
        <span aria-hidden="true" className="absolute -left-[3px] top-[17%] h-[5%] w-[4px] rounded-l-[2px] bg-gradient-to-r from-[#3a4050] to-[#7d8597]" />
        <span aria-hidden="true" className="absolute -left-[3px] top-[25%] h-[9%] w-[4px] rounded-l-[2px] bg-gradient-to-r from-[#3a4050] to-[#7d8597]" />
        <span aria-hidden="true" className="absolute -left-[3px] top-[36%] h-[9%] w-[4px] rounded-l-[2px] bg-gradient-to-r from-[#3a4050] to-[#7d8597]" />
        <span aria-hidden="true" className="absolute -right-[3px] top-[28%] h-[13%] w-[4px] rounded-r-[2px] bg-gradient-to-l from-[#3a4050] to-[#7d8597]" />
        <div className="relative rounded-[54px] bg-[linear-gradient(145deg,#b4bccb_0%,#4a5163_18%,#1b1f2a_48%,#3c4354_80%,#aab2c3_100%)] p-[3px] shadow-[0_60px_90px_-40px_rgba(0,0,0,.95),0_30px_120px_-50px_rgba(124,58,237,.6)]">
          <div className="rounded-[51px] bg-[#040509] p-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.07),inset_0_1px_2px_rgba(255,255,255,.12)]">
            <div className="relative aspect-[390/844] overflow-hidden rounded-[41px] bg-black">
              {children}
              <span aria-hidden="true" className="absolute left-1/2 top-[10px] z-20 h-[24px] w-[30%] -translate-x-1/2 rounded-full bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,.05)]" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-[41px] bg-[linear-gradient(118deg,rgba(255,255,255,.13)_0%,rgba(255,255,255,.04)_26%,transparent_40%)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
// What's on the screen: the recording, or its still on slow phones, or the person's photo and name.
function Screen({ src, p, active = true, onLoop }: { src: string; p: BioPage; active?: boolean; onLoop?: () => void }) {
  const lite = useLite();
  const vid = VIDEOS[src];
  const shot = vid?.poster || SHOTS[src];
  // A phone that isn't the one in front shows its still, so it never sits black while its recording loads.
  return vid && !lite && active
    ? <PhoneVideo mp4={vid.mp4} poster={vid.poster} active={active} onLoop={onLoop} />
    : shot
    ? <img src={shot} alt="" loading="lazy" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top" />
    : <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_35%,#1b2350,#04060c)] text-center">
        <span><img src={p.portrait} alt="" className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-sky-300/60" /><span className="mt-3 block font-display text-3xl font-black uppercase">{p.first}</span></span>
      </span>;
}
function Phone({ src, p, label, className = "", active = true, onLoop, tilt = false }: { src: string; p: BioPage; label?: string; lite?: boolean; className?: string; active?: boolean; onLoop?: () => void; tilt?: boolean }) {
  return (
    <PhoneFrame label={label || `${p.first} ${p.last}'s page on a phone`} className={className} tilt={tilt}>
      <Screen src={src} p={p} active={active} onLoop={onLoop} />
    </PhoneFrame>
  );
}
// One phone whose screen moves through several pages (the hero and the examples).
function RotatingPhone({ items, i, label, onLoop, tilt = false }: { items: { src: string; p: BioPage }[]; i: number; label: string; onLoop?: () => void; tilt?: boolean }) {
  return (
    <PhoneFrame label={label} tilt={tilt}>
      {items.map((x, n) => (
        <div key={x.src} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${n === i ? "opacity-100" : "opacity-0"}`}>
          <Screen src={x.src} p={x.p} active={n === i} onLoop={n === i ? onLoop : undefined} />
        </div>
      ))}
    </PhoneFrame>
  );
}

// Shared pieces, one system for the whole page (Dec 21, modeled on the clean, deep, spacious feel Stephen pointed to):
// one heavy font, headings in light metal with the key words in a blue-to-violet gradient, glass pill buttons,
// glass cards with a glow behind them, light arcs for depth, and a lot of room between sections.
function Two({ a, b, stack = false }: { a: string; b?: string; stack?: boolean }) {
  // stack: each part on its own line, so a two-part heading never breaks in an odd place.
  if (stack) return <><span className="l-metal block">{a}</span>{b && <span className="l-accent block">{b}</span>}</>;
  return <><span className="l-metal">{a}</span>{b && <> <span className="l-accent">{b}</span></>}</>;
}
function Heading({ kicker, children, big = false, center = false }: { kicker?: string; children: React.ReactNode; big?: boolean; center?: boolean }) {
  return (
    <div className={center ? "text-center" : "max-md:text-center"}>
      {kicker && <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.24em] text-indigo-200/70">{kicker}</p>}
      <h2 className={`l-h pb-[.06em] [text-wrap:balance] ${big ? "text-[clamp(44px,9.5vw,88px)] lg:text-[clamp(44px,4.2vw,60px)]" : "text-[clamp(38px,8vw,64px)] lg:text-[clamp(38px,3.6vw,52px)]"}`}>{children}</h2>
    </div>
  );
}
function Tick() {
  return (
    <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-b from-indigo-300/25 to-violet-500/20 text-indigo-100 shadow-[inset_0_1px_0_rgba(255,255,255,.3),inset_0_0_0_1px_rgba(165,180,252,.35)]">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
    </span>
  );
}
function Checks({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 flex flex-col gap-4 max-md:mx-auto max-md:w-fit">
      {items.map((x) => (
        <li key={x} className="flex items-start gap-3 text-[16.5px] leading-snug text-white/90"><Tick /><span className="pt-[3px]">{x}</span></li>
      ))}
    </ul>
  );
}
// The same checkmarks as glass pills in a centered row, for the centered sections.
function Chips({ items, left = false }: { items: string[]; left?: boolean }) {
  return (
    <ul className={`mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2.5 ${left ? "lg:mx-0 lg:justify-start" : ""}`}>
      {items.map((x) => (
        <li key={x} className="l-btn-glass flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-[15px] text-white/90"><Tick /><span className="text-left">{x}</span></li>
      ))}
    </ul>
  );
}
function Button({ href, children, center = false, chat }: { href: string; children: React.ReactNode; center?: boolean; chat?: string }) {
  return <div className={`mt-9 ${center ? "flex justify-center" : ""}`}><a href={href} data-chat={chat} className="l-btn l-btn-primary w-full sm:w-auto">{children} <Arrow /></a></div>;
}
function Quiet({ links, left = false }: { links: { href: string; label: string }[]; left?: boolean }) {
  return (
    <p className={`mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] ${left ? "lg:justify-start" : ""}`}>
      {links.map((l) => <a key={l.href} href={l.href} className="inline-flex min-h-[44px] items-center font-medium text-indigo-200 underline decoration-indigo-200/30 underline-offset-4 hover:decoration-indigo-200">{l.label}</a>)}
    </p>
  );
}
// Sections rise in once as they come on screen. They start showing a little before they reach the screen,
// and everything shows after a few seconds anyway, so a slow or odd browser never leaves a blank space.
function Fade({ lite, className = "", children }: { lite: boolean; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(lite);
  useEffect(() => {
    if (lite || shown) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown(true); }, { rootMargin: "0px 0px 15% 0px" });
    io.observe(el);
    const t = setTimeout(() => setShown(true), 3500);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [lite, shown]);
  return (
    <motion.div ref={ref} initial={lite ? false : { opacity: 0, y: 24 }} animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className={className}>{children}</motion.div>
  );
}
// A soft glow behind a picture, for depth. (The tilted light rings and planet arcs came out Dec 22: invented decoration.)
function Depth(_: { ring?: boolean }) {
  return <span aria-hidden="true" className="l-glow" />;
}

// The opening: a short line, what you get, one button, and the profile link that opens the page.
// The hero shows real pages: Helping Hands Systems' own link-in-bio page, then Stephen's.
// Each starts as a social profile with its link, and the phone below plays that page.
const HERO = [
  { src: "/hhs/", p: hhs, name: "Helping Hands Systems", line: "Websites, phone agents and RivRyn", photo: "/media/hhs/logo.webp", slug: "hhs" },
  { src: "/stephen/", p: stephen, name: "Stephen Curry", line: "Websites for local businesses", photo: stephen.portrait, slug: "stephen" },
];
// Real screenshots of the Instagram profile, with the bio link showing, go here by page slug
// (for example "hhs": "/media/hhs/instagram-profile.webp"). Until one is added, the plain card below shows instead.
// Never draw a fake Instagram profile or make up follower numbers.
const PROFILE_SHOTS: Record<string, string> = {};
function HeroPhones({ lite }: { lite: boolean }) {
  const [i, setI] = useState(0);
  const next = () => setI((x) => (x + 1) % HERO.length); // after each recording plays through once
  const h = HERO[i];
  return (
    <div className="relative mx-auto w-full max-w-[360px] lg:max-w-[310px]">
      {PROFILE_SHOTS[h.slug]
        ? <figure className="l-card relative z-10 overflow-hidden rounded-[24px] p-2">
            <img src={PROFILE_SHOTS[h.slug]} alt={`${h.name}'s Instagram profile with the bio link`} className="w-full rounded-[18px]" />
            <figcaption className="px-2 pb-1 pt-2 text-[12px] text-white/50">The real profile, with the link in the bio</figcaption>
          </figure>
        : <>
      {/* until a real screenshot is added: a plain card with photo, name, bio and the one link that matters */}
      <div className="l-card relative z-10 rounded-[24px] p-4">
        <div className="flex items-center gap-3">
          <img src={h.photo} alt="" className="h-14 w-14 rounded-full bg-black/40 object-cover ring-2 ring-pink-400/70" />
          <div><p className="text-[15px] font-semibold">{h.name}</p><p className="text-[15px] leading-snug text-mist">{h.line.replace(" · ", " ·\u00a0")}</p></div>
        </div>
        <p className="bio-link mt-3 inline-flex items-center gap-1.5 rounded-[4px] px-1.5 py-0.5 text-[14px] font-semibold text-sky-300">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
          {linkLabel(h.slug)}
        </p>
        <p className="mt-2 text-[12px] text-white/50">How it looks in a profile</p>
      </div>
          </>}
      <div aria-hidden="true" className="relative mx-auto h-12 w-[2px] bg-gradient-to-b from-sky-300 to-violet-500 shadow-[0_0_16px_rgba(56,189,248,.9)]"><span className="drop absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-sky-200 shadow-[0_0_14px_4px_rgba(56,189,248,.9)]" /></div>
      <div className="relative mx-auto w-[76%]"><Depth ring={false} />
        <RotatingPhone items={HERO} i={i} tilt onLoop={!lite ? next : undefined} label={`${h.name}'s link-in-bio page on a phone`} />
      </div>
    </div>
  );
}

// On wide screens the hero is two columns, words on the left and the real page on the right,
// so the demo is in the first screen. On phones it stays centered with the page under the words.
function Hero({ lite }: { lite: boolean }) {
  return (
    <section id="top" className="relative px-5 pb-10 pt-28 md:pb-16 md:pt-32 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[1.2fr_.8fr] lg:items-center lg:gap-14">
        <div className="relative z-[2] mx-auto max-w-5xl text-center lg:mx-0 lg:text-left">
          <p className="mb-5 text-[13px] font-semibold uppercase tracking-[0.24em] text-indigo-200/70">Avatar pages</p>
          <h1 className="l-h pb-[.06em] [text-wrap:balance] text-[clamp(30px,8.2vw,100px)] lg:text-[clamp(50px,5vw,72px)] lg:[&_span]:whitespace-nowrap">
            <span className="l-metal block">Is your bio link</span><span className="l-accent block">losing you customers?</span>
          </h1>
          <p className="mx-auto mt-7 max-w-[46ch] text-[18px] leading-relaxed text-white/75 md:text-[20px] lg:mx-0">Someone taps your link, sees a plain list of buttons, and leaves without messaging you. Your avatar page fixes that: they meet you and reach you in one tap. We build yours with:</p>
          <Chips items={["Your face and one line about you", "The way people reach you", "Your free offer", "What you sell", "Your socials"]} left />
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <a href="#chat" className="l-btn l-btn-primary">Get mine built <Arrow /></a>
            <a href="#examples" className="l-btn l-btn-glass">See real pages</a>
          </div>
          <Quiet links={[{ href: "#demo", label: "Try the demo" }, { href: "#looks", label: "See the looks" }]} left />
        </div>
        <div className="relative mx-auto mt-14 max-w-6xl md:mt-16 lg:mt-0 lg:w-full">
          <div className="relative z-[1]"><HeroPhones lite={lite} /></div>
        </div>
      </div>
    </section>
  );
}

// Each look gets one simple section: name, what it's like, checkmarks, one button, one phone.
// The switch under the phone shows the same page in the other look, right here, without leaving.
const LOOK_CHECKS: Record<string, string[]> = {
  orbit: ["You in the middle, what you do circling you", "Your work shown as pictures around you", "Your big WhatsApp, text or booking button"],
  guide: ["Your free guide first, then what you sell", "Chapters people read in order", "Your products on a shelf at the end"],
};
function Switch({ value, onChange, label }: { value: "orbit" | "guide"; onChange: (v: "orbit" | "guide") => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="l-btn-glass mx-auto mt-5 flex w-fit gap-1 rounded-full p-1">
      {(["orbit", "guide"] as const).map((v) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
          className={`min-h-[44px] rounded-full px-5 text-[14px] font-semibold ${value === v ? "l-btn-primary text-white" : "text-white/80"}`}>{v === "orbit" ? "Orbit" : "Guide"}</button>
      ))}
    </div>
  );
}
function LookRow({ l, i, lite }: { l: (typeof LOOKS)[number]; i: number; lite: boolean }) {
  const [shown, setShown] = useState<"orbit" | "guide">(l.id);
  const src = shown === l.p.template ? `/${l.p.slug}/` : `/${l.p.slug}/${shown}/`;
  return (
    <Fade lite={lite} className={`grid items-center gap-12 md:grid-cols-2 md:gap-20 ${i % 2 ? "" : "md:[&>*:first-child]:order-2"}`}>
      <div>
        <Heading kicker={`LOOK 0${i + 1}`}><Two a={l.name} /></Heading>
        <p className="mt-6 max-w-[44ch] text-[17.5px] leading-relaxed max-md:mx-auto max-md:text-center text-white/70">{l.line}</p>
        <Checks items={LOOK_CHECKS[l.id]} />
        <p className="mt-6 text-[15px] text-white/65 max-md:text-center">Shown with {l.p.first} {l.p.last}'s page.</p>
        <Button href="#chat" chat={`I'd like my page in ${l.name}`}>Get mine in {l.name}</Button>
      </div>
      <div>
        <div className="relative mx-auto w-[74%] max-w-[320px]">
          <Depth />
          <Phone src={src} p={l.p} label={`${l.p.first} ${l.p.last}'s page in the ${shown === "orbit" ? "Orbit" : "Guide"} look`} className="relative" />
        </div>
        <p className="mt-10 text-center text-[15px] text-white/65">Same page in the other look:</p>
        <Switch value={shown} onChange={setShown} label={`Show ${l.p.first}'s page in a look`} />
      </div>
    </Fade>
  );
}
function Looks({ lite }: { lite: boolean }) {
  return (
    <section id="looks" className="relative scroll-mt-16 px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Fade lite={lite} className="mx-auto max-w-[640px] text-center">
          <Heading big center><Two a="Pick a" b="look" /></Heading>
          <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-relaxed text-white/70 [text-wrap:balance]">Each one is a real page we built. Pick the one you like, and we build yours in that look.</p>
        </Fade>
        <div className="mt-20 flex flex-col gap-28 md:mt-28 md:gap-40">
          {LOOKS.map((l, i) => <LookRow key={l.id} l={l} i={i} lite={lite} />)}
        </div>
      </div>
    </section>
  );
}

// What an avatar page is, in plain words, before anything else. Shown with Shayne's real page.
// Only says what the builder does today: you start from your photo. The moving cut-outs on Stephen's and
// Shayne's pages were made for them by hand, so the note under the phone says so.
// A click-through demo: the visitor taps through the same steps as the builder with a made-up
// sample person, and the phone draws the real look as they go. Nothing is sent or charged, and
// a photo they add stays on their phone. The last step hands the demo to the builder or the chat.
const DEMO_LOOKS: { id: Draft["look"]; name: string; line: string }[] = [
  { id: "orbit", name: "Orbit", line: "You in the middle, what you do around you" },
  { id: "guide", name: "Guide", line: "Your free guide first, then what you sell" },
  { id: "simple", name: "Simple", line: "Your photo, then a clean card for each link" },
];
const DEMO_ITEMS = [
  { id: "d1", name: "Full detail", line: "Inside and out, in your driveway.", price: "$180", link: "", image: "" },
  { id: "d2", name: "Interior refresh", line: "Seats, carpets and glass, done in two hours.", price: "$95", link: "", image: "" },
  { id: "d3", name: "Ceramic coating", line: "A year of shine and easy washes.", price: "$650", link: "", image: "" },
];
const demoDraft = (look: Draft["look"]): Draft => ({
  ...emptyDraft(look), first: "Jordan", last: "Reyes", business: "Reyes Mobile Detailing", town: "San Antonio, Texas",
  tagline: "Mobile car detailing that comes to your driveway.", reach: { kind: "phone", value: "1 210 555 0147" },
  items: DEMO_ITEMS, offerOn: look === "guide", offer: { title: "Free car care checklist", line: "Five things that keep your paint looking new.", link: "" },
  socials: { Instagram: "reyesdetailing", TikTok: "reyesdetailing" }, colors: { ...PALETTES[look === "guide" ? 1 : look === "simple" ? 2 : 0] },
});
const DEMO_STEPS = ["Pick a look", "Your details", "Your offers", "We build it"];
const demoField = "mt-1 w-full rounded-[10px] bg-white/[.06] px-3.5 py-2.5 text-[16px] md:mt-1.5 md:py-3 text-white placeholder:text-white/35 shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] outline-none focus:shadow-[inset_0_0_0_1.5px_#a5b4fc]";

function Demo({ lite }: { lite: boolean }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(() => demoDraft("simple"));
  const [on, setOn] = useState(false);
  const [peek, setPeek] = useState("");
  const box = useRef<HTMLElement>(null);
  const file = useRef<HTMLInputElement>(null);
  // The phone runs the real page, so it only starts once the demo is near the screen. While the demo is on
  // screen, the page marks itself so the floating chat button steps aside on phones and covers no control.
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "400px 0px" });
    const seen = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute("data-demo", e.isIntersecting), { rootMargin: "-20% 0px" });
    io.observe(el); seen.observe(el);
    return () => { io.disconnect(); seen.disconnect(); document.documentElement.removeAttribute("data-demo"); };
  }, []);
  const up = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const go = (i: number) => { setStep(i); setPeek(i === 2 ? (d.items[0]?.name ?? "") : ""); };
  const pickLook = (look: Draft["look"]) => setD((x) => ({ ...x, look, offerOn: look === "guide", colors: { ...PALETTES[look === "guide" ? 1 : look === "simple" ? 2 : 0] } }));
  const toggleItem = (id: string) => {
    const has = d.items.some((i) => i.id === id);
    const items = has ? d.items.filter((i) => i.id !== id) : DEMO_ITEMS.filter((i) => i.id === id || d.items.some((x) => x.id === i.id));
    up({ items }); setPeek(has ? (items[0]?.name ?? "") : DEMO_ITEMS.find((i) => i.id === id)!.name);
  };
  const look = DEMO_LOOKS.find((l) => l.id === d.look)!;
  const label = "block text-[13px] text-white/70 md:text-[15px]";
  const photoInput = <input ref={file} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) up({ photo: await shrinkImage(f, 640) }); e.target.value = ""; }} />;
  const initials = d.photo ? <img src={d.photo} alt="" className="h-full w-full object-cover" /> : (d.first[0] ?? "") + (d.last[0] ?? "");
  const nameFields = (
    <>
      <label className={label}>First name<input className={demoField} value={d.first} onFocus={() => setPeek("")} onChange={(e) => up({ first: e.target.value })} /></label>
      <label className={label}>Last name<input className={demoField} value={d.last} onFocus={() => setPeek("")} onChange={(e) => up({ last: e.target.value })} /></label>
    </>
  );
  const tagField = <label className={label}>One line about you<input className={demoField} value={d.tagline} onFocus={() => setPeek("")} onChange={(e) => up({ tagline: e.target.value })} /></label>;
  const looks = (cls: string) => (
    <div className={cls} role="radiogroup" aria-label="Looks">
      {DEMO_LOOKS.map((l) => (
        <button key={l.id} type="button" role="radio" aria-checked={d.look === l.id} onClick={() => pickLook(l.id)}
          className={`rounded-[12px] text-left transition-shadow max-md:min-h-[52px] max-md:px-3.5 max-md:py-1.5 md:flex md:items-center md:justify-between md:gap-3 md:rounded-[14px] md:px-4 md:py-3.5 ${d.look === l.id ? "bg-white/[.08] shadow-[0_0_0_2px_#a5b4fc]" : "bg-white/[.03] text-white/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,.3)]"}`}>
          <span className="md:hidden"><span className="block text-[16px] font-semibold leading-5 text-white">{l.name}</span><span className="block text-[14px] font-normal leading-5 text-white/65">{l.line}</span></span>
          <span className="max-md:hidden"><span className="block text-[18px] font-semibold text-white">{l.name}</span><span className="mt-0.5 block text-[15px] text-white/65">{l.line}</span></span>
          <span aria-hidden="true" className={`h-5 w-5 shrink-0 rounded-full max-md:hidden ${d.look === l.id ? "bg-indigo-300 shadow-[inset_0_0_0_4px_#1b1840]" : "shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.4)]"}`} />
        </button>
      ))}
    </div>
  );
  const offers = (
    <div className="flex flex-col gap-2 md:gap-3">
      {DEMO_ITEMS.map((it) => {
        const onIt = d.items.some((x) => x.id === it.id);
        return (
          <button key={it.id} type="button" role="switch" aria-checked={onIt} onClick={() => toggleItem(it.id)}
            className={`flex min-h-[48px] items-center justify-between gap-3 rounded-[14px] px-4 py-2 text-left transition-shadow md:py-3.5 ${onIt ? "bg-white/[.07] shadow-[inset_0_0_0_1px_rgba(165,180,252,.5)]" : "bg-white/[.02] shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]"}`}>
            <span><span className="block text-[16px] font-semibold md:text-[17px]">{it.name}{it.price && <span className="ml-2 font-normal text-white/60">{it.price}</span>}</span><span className="mt-0.5 block text-[15px] text-white/60 max-md:hidden">{it.line}</span></span>
            <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${onIt ? "bg-indigo-400" : "bg-white/15"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-[left] ${onIt ? "left-6" : "left-1"}`} /></span>
          </button>
        );
      })}
    </div>
  );
  const finish = (
    <div className="flex flex-col gap-2.5 md:gap-3">
      <a href="#chat" data-chat={`I'd like my page in ${look.name}`} className="l-btn l-btn-primary w-full">Get mine built <Arrow /></a>
      <a href="#ways" className="l-btn l-btn-glass w-full">See what we build</a>
      <p className="text-center text-[14px] text-white/55">Standard is $497 setup + $97/mo. Signature, with a moving cut-out of you, is $1,497 + $49/mo.</p>
    </div>
  );
  return (
    <section ref={box} id="demo" className="relative scroll-mt-16 px-5 pb-6 pt-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Fade lite={lite} className="mx-auto max-w-[720px] text-center">
          <Heading big center><Two a="Try it before" b="you buy it" /></Heading>
          <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-relaxed text-white/70 [text-wrap:balance]">Tap through the four steps with a sample page and watch it come together on the phone. Nothing is sent or charged.</p>
        </Fade>
        <div className="mt-8 grid items-start gap-3.5 md:mt-16 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          {/* Phones: one compact card under the preview, sized so the two fit on one screen together. */}
          <div className="l-card rounded-[22px] p-3.5 md:hidden">
            <div className="flex items-center justify-between gap-2">
              {step > 0 ? <button type="button" onClick={() => go(step - 1)} aria-label="Back"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white/75"><Arrow className="h-5 w-5 rotate-180" /></button> : <span className="w-11 shrink-0" />}
              <p className="text-center text-[16px] font-semibold leading-tight" aria-live="polite"><span className="text-white/55">{step + 1} of 4 · </span>{DEMO_STEPS[step]}</p>
              {step < 3 ? <button type="button" onClick={() => go(step + 1)} className="l-btn-primary inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold text-white">Next <Arrow /></button> : <span className="w-11" />}
            </div>
            <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {DEMO_STEPS.map((t, i) => <span key={t} className={`h-1 rounded-full ${i <= step ? "bg-indigo-300" : "bg-white/12"}`} />)}
            </div>
            <div className="mt-3.5 h-[174px]">
              {step === 0 && looks("flex flex-col gap-1.5")}
              {step === 1 && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-end gap-2.5">
                    <button type="button" onClick={() => file.current?.click()} aria-label="Try it with your photo. It stays on your phone."
                      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[.06] text-[14px] font-semibold text-white/75 ring-1 ring-white/20">
                      <span className="grid h-full w-full place-items-center overflow-hidden rounded-full">{initials}</span>
                      <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid h-[18px] w-[18px] place-items-center rounded-full bg-indigo-400 text-[14px] font-bold leading-none text-white">+</span>
                    </button>
                    <div className="grid flex-1 grid-cols-2 gap-2.5">{nameFields}</div>
                  </div>
                  {tagField}
                </div>
              )}
              {step === 2 && offers}
              {step === 3 && finish}
            </div>
            {photoInput}
          </div>
          {/* Desktop: tabs, a roomier card, and the phone beside it. */}
          <div className="l-card flex min-h-[620px] flex-col rounded-[28px] p-8 max-md:hidden">
            <ol className="grid grid-cols-4 gap-2" aria-label="Demo steps">
              {DEMO_STEPS.map((t, i) => (
                <li key={t}>
                  <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined}
                    className={`flex min-h-[44px] w-full flex-col items-center justify-center gap-1.5 rounded-[12px] px-1 py-2.5 text-center text-[14px] font-semibold leading-tight transition-colors ${step === i ? "bg-white/[.08] text-white" : "text-white/65 hover:text-white/85"}`}>
                    <span className={`grid h-8 w-8 place-items-center rounded-full text-[15px] ${step >= i ? "l-btn-primary text-white" : "bg-white/[.06] text-white/60"}`}>{i + 1}</span>
                    {t}
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-1 flex-col border-t border-white/10 pt-6">
              <h3 className="text-[22px] font-semibold leading-tight">{DEMO_STEPS[step]}</h3>
              <div className="mt-5">
                {step === 0 && looks("flex flex-col gap-3")}
                {step === 1 && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[.06] text-[20px] font-semibold text-white/70 ring-1 ring-white/15">{initials}</span>
                      <div>
                        <button type="button" onClick={() => file.current?.click()} className="min-h-[44px] text-left text-[16px] font-semibold text-indigo-200 hover:text-white">{d.photo ? "Change the photo" : "Try it with your photo"}</button>
                        <p className="-mt-1.5 text-[14px] text-white/55">It stays on your phone.</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">{nameFields}</div>
                    {tagField}
                    <label className={label}>Business name<input className={demoField} value={d.business} onFocus={() => setPeek(d.business)} onChange={(e) => { up({ business: e.target.value }); setPeek(e.target.value); }} /></label>
                  </div>
                )}
                {step === 2 && (<><p className="mb-3 text-[15px] text-white/65">Turn each one on or off and watch the page change.</p>{offers}</>)}
                {step === 3 && (
                  <>
                    <p className="mb-5 text-[16px] leading-relaxed text-white/70">That's the look. Send us your real photo and links, and we build yours and send you a preview.</p>
                    {finish}
                    <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-[15px]">
                      <div><dt className="text-white/55">Look</dt><dd className="mt-1 font-semibold">{look.name}</dd></div>
                      <div><dt className="text-white/55">Name</dt><dd className="mt-1 truncate font-semibold">{`${d.first} ${d.last}`.trim() || "Not set"}</dd></div>
                      <div><dt className="text-white/55">Offers</dt><dd className="mt-1 font-semibold">{d.items.length} of {DEMO_ITEMS.length} on</dd></div>
                    </dl>
                  </>
                )}
              </div>
            </div>
            {step < 3 && (
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button type="button" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0} className="min-h-[44px] px-2 text-[16px] font-semibold text-white/70 hover:text-white disabled:opacity-0">Back</button>
                <button type="button" onClick={() => go(step + 1)} className="l-btn l-btn-primary">Next: {DEMO_STEPS[step + 1]} <Arrow /></button>
              </div>
            )}
          </div>
          <div className="max-md:order-first md:sticky md:top-24">
            <div className="mx-auto w-[min(56vw,244px)] max-md:[@media(max-height:719px)]:w-[192px] md:w-[300px]">
              {on ? <LivePhone d={d} peek={peek} screen="aspect-[390/620] md:aspect-[390/780]" /> : <div className="aspect-[390/580] w-full rounded-[44px] bg-white/[.04] md:aspect-[390/800]" />}
            </div>
            <p className="mx-auto mt-5 max-w-[34ch] text-center text-[15px] text-white/60 max-md:hidden">The real page, drawn live. Tap around inside it.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Avatar({ lite }: { lite: boolean }) {
  return (
    <section id="avatar" className="relative scroll-mt-16 px-5 py-16 md:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2 md:gap-16">
        <Fade lite={lite}>
          <Heading big><Two a="What's an" b="avatar page?" stack /></Heading>
          <p className="mt-6 max-w-[46ch] text-[17.5px] leading-relaxed max-md:mx-auto max-md:text-center text-white/70">It's the page that opens when someone taps the link in your bio. They meet you first: your photo in the middle, what you do around you, and one button to reach you.</p>
          <Checks items={[
            "Opens from the link in your Instagram, TikTok or Facebook bio",
            "Puts you front and center the moment they tap",
            "Lives on one short link that's yours to keep",
          ]} />
          <Button href="#chat">Get mine built</Button>
        </Fade>
        <Fade lite={lite} className="relative">
          <div className="relative mx-auto w-[74%] max-w-[320px] md:max-w-[290px]">
            <Depth />
            <Phone src="/shayne/" p={shayne} lite={lite} className="relative" label="Shayne McCarthy's avatar page on a phone" />
          </div>
          <p className="relative z-10 mx-auto mt-10 max-w-[38ch] text-center text-[15px] leading-relaxed text-white/65">Shayne's page, with a moving cut-out of him that we made. We can make one of you too. <a href="#chat" data-chat="I'd like a moving cut-out of me" className="inline-block py-3 -my-3 font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">Ask us</a>.</p>
        </Fade>
      </div>
    </section>
  );
}

// What the page does for the person who buys it. The picture is a sample of their stats.
function Does({ lite }: { lite: boolean }) {
  const rows: [string, number][] = [["Message me on WhatsApp", 31], ["Free guide", 18], ["Shop", 12]];
  return (
    <section id="what" className="relative scroll-mt-16 px-5 py-16 md:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2 md:gap-16">
        <Fade lite={lite}>
          <Heading big><Two a="Turn taps into" b="messages" stack /></Heading>
          <p className="mt-6 max-w-[44ch] text-[17.5px] leading-relaxed max-md:mx-auto max-md:text-center text-white/70">Your page tells them who you are and what to do next, so more of those taps turn into messages, bookings and sales.</p>
          <Checks items={[
            "Shows who you are before anyone messages you",
            "Gets people to message, call or book you in one tap",
            "Lets people see what you sell before they have to ask",
            "Collects interest with your free guide or offer",
            "Shows you who visited, where they came from and what they tapped",
          ]} />
          <Button href="#chat">Get mine built</Button>
        </Fade>
        <Fade lite={lite} className="relative mx-auto w-full max-w-[420px]">
          <Depth />
          <div className="l-card relative rounded-[28px] p-6 md:[transform:perspective(1400px)_rotateY(-7deg)_rotateX(3deg)]" role="img" aria-label="A sample of the stats you see for your page">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-200/70">SAMPLE · YOUR PAGE THIS WEEK</p>
            <div className="mt-5 grid grid-cols-3">
              {[["Views", "214"], ["New visitors", "167"], ["Taps", "61"]].map(([k, v]) => (
                <div key={k} className="border-l border-white/10 pl-3 first:border-l-0 first:pl-0"><p className="text-[12px] text-white/55">{k}</p><p className="l-metal mt-1 text-[30px] font-bold tabular-nums leading-none tracking-tight">{v}</p></div>
              ))}
            </div>
            <p className="mt-7 text-[13px] text-white/55">Most tapped</p>
            <ul className="mt-3 flex flex-col gap-3.5">
              {rows.map(([k, v]) => (
                <li key={k}>
                  <div className="flex justify-between text-[14px]"><span>{k}</span><span className="tabular-nums">{v}</span></div>
                  <div className="mt-1.5 h-[6px] rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-gradient-to-r from-sky-300 to-violet-400 shadow-[0_0_12px_rgba(139,123,255,.7)]" style={{ width: `${(v / 31) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-white/55">Top source: <span className="text-white">Instagram</span> · Mostly <span className="text-white">phones</span></p>
          </div>
        </Fade>
      </div>
    </section>
  );
}

// Real examples: one phone that moves through the pages we've built. Pictures only, nothing to tap away to.
const EXAMPLES: { src: string; p: BioPage; look: string; line: string }[] = [
  { src: "/stephen/", p: stephen, look: "Orbit", line: "Websites, phone agents, RivRyn and solar, circling him." },
  { src: "/shayne/", p: shayne, look: "Guide", line: "His free hydrogen water guide first, then the machines he sells." },
  { src: "/stephen/guide/", p: stephen, look: "Guide", line: "The same details as his Orbit page, laid out as a guide." },
  { src: "/shayne/orbit/", p: shayne, look: "Orbit", line: "The same details as his Guide page, his machines circling him." },
];
// Real examples: the pages we've built, fanned out on a lit horizon. The middle one plays; tap a side one to bring it forward.
// They're pictures only, nothing taps away to. On a phone only the middle one shows, so they never overlap.
function Examples({ lite }: { lite: boolean }) {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (lite || held) return;
    // Phones without a recording move on by time; recordings move on when they've played through.
    if (VIDEOS[EXAMPLES[i].src]) return;
    const t = setTimeout(() => setI((x) => (x + 1) % EXAMPLES.length), 4000);
    return () => clearTimeout(t);
  }, [lite, held, i]);
  const e = EXAMPLES[i];
  const N = EXAMPLES.length;
  const pick = (n: number) => { setI(n); setHeld(true); };
  return (
    <section id="examples" className="relative scroll-mt-16 px-5 py-16 md:py-20">
      <Fade lite={lite} className="relative z-[2] mx-auto max-w-[720px] text-center">
        <Heading big center><Two a="Real pages," b="real people" /></Heading>
        <p className="mx-auto mt-6 max-w-[44ch] text-[18px] leading-relaxed text-white/70 [text-wrap:balance] md:max-w-[60ch]">We built these pages. This is how people see them on a phone.</p>
      </Fade>
      <div className="relative mx-auto mt-16 max-w-6xl md:mt-24">
        <div className="relative z-[1] mx-auto w-[70%] max-w-[300px]">
          {EXAMPLES.map((x, n) => {
            const rel = (n - i + N) % N;
            const pos = rel === 0 ? "c" : rel === 1 ? "r" : rel === N - 1 ? "l" : "h";
            const transform = { c: "translate3d(0,0,0) scale(1)", r: "translate3d(106%,7%,0) scale(.8) rotate(6deg)", l: "translate3d(-106%,7%,0) scale(.8) rotate(-6deg)", h: "translate3d(0,12%,0) scale(.6)" }[pos];
            const label = `${x.p.first} ${x.p.last}'s page in the ${x.look} look`;
            return (
              <div key={x.src} aria-hidden={pos !== "c"} style={{ transform }}
                className={`${n === 0 ? "relative" : "absolute inset-0"} transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${pos === "c" ? "z-20 opacity-100" : pos === "h" ? "pointer-events-none z-0 opacity-0" : "z-10 opacity-0 brightness-[.7] max-md:pointer-events-none md:opacity-70 md:hover:opacity-90"}`}>
                {pos === "c"
                  ? <Phone src={x.src} p={x.p} active onLoop={!lite && !held ? () => setI((k) => (k + 1) % N) : undefined} label={label} />
                  : <button type="button" tabIndex={-1} onClick={() => pick(n)} className="block w-full cursor-pointer text-left"><Phone src={x.src} p={x.p} active={false} label={label} /></button>}
              </div>
            );
          })}
        </div>
      </div>
      <Fade lite={lite} className="relative z-[2] mx-auto mt-14 max-w-[720px] text-center">
        <p className="text-[17px] font-semibold" aria-live="polite">{e.p.first} {e.p.last} · {e.look}</p>
        <p className="mx-auto mt-1 max-w-[44ch] text-[15px] text-white/65 [text-wrap:balance]">{e.line}</p>
        <div className="mt-4 flex justify-center gap-1" role="group" aria-label="Pick an example">
          {EXAMPLES.map((x, n) => (
            <button key={x.src} type="button" aria-label={`${x.p.first} ${x.p.last}, ${x.look}`} aria-pressed={n === i} onClick={() => pick(n)}
              className="grid h-11 w-11 place-items-center"><span className={`block h-2.5 rounded-full transition-all ${n === i ? "w-7 bg-gradient-to-r from-sky-300 to-violet-400" : "w-2.5 bg-white/30"}`} /></button>
          ))}
        </div>
        <Chips items={["Two real people, two different businesses", "See which look fits you best", "Yours gets your photo, links and colors"]} />
        <Button href="#chat" center>Get mine built</Button>
      </Fade>
    </section>
  );
}

const NAMES = ["yourname", "mason", "jordan", "maya", "yourname"];
function Address({ lite }: { lite: boolean }) {
  const [i, set] = useState(0);
  const [n, setN] = useState(NAMES[0].length);
  useEffect(() => {
    if (lite) return;
    const w = NAMES[i % NAMES.length];
    const t = setTimeout(() => { if (n < w.length) setN(n + 1); else { setN(0); set(i + 1); } }, n < w.length ? 110 : 1800);
    return () => clearTimeout(t);
  }, [i, n, lite]);
  const w = NAMES[i % NAMES.length].slice(0, lite ? undefined : n);
  return (
    <span className="inline-flex max-w-full items-center gap-2 overflow-hidden rounded-[8px] bg-black/40 px-3 py-2 font-mono text-[12.5px] text-mist shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)] sm:text-[16px]">
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-emerald-300" fill="currentColor" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1v11H6V10zm2 0h6V8a3 3 0 0 0-6 0z" /></svg>
      <span className="truncate">{linkLabel("").replace(/yourname$/, "")}<b className="text-sky-300">{w}</b><span className="caret">|</span></span>
    </span>
  );
}

const STEPS: { t: string; b: string; list?: string[]; addr?: boolean }[] = [
  { t: "Pick a look", b: "Orbit or Guide, the two above, or Simple for a lighter page." },
  { t: "Send us what you have", b: "Your photo, name and one line about you, your main button (WhatsApp, text, Instagram, booking or email), what you offer with prices and pictures, and your socials and colors. Send it whichever way is easiest:", list: ["A shared Google Drive folder with your photos and links", "A short form with your details", "Your social media links, and we work from those"] },
  { t: "We build it and send you a preview", b: "We build your page, check it on real phones, and send you a link to see it before it goes live. Tell us what to change." },
  { t: "Put it in your bio", b: "Paste your link into Instagram, TikTok and Facebook. Want something changed later? Tell us and we update it.", addr: true },
];

// Four short steps, one button, and one picture: the same page shown in the other look.
function How({ lite }: { lite: boolean }) {
  return (
    <section id="how" className="relative px-5 py-16 md:py-20">
      <div className="mx-auto grid max-w-6xl items-start gap-14 md:grid-cols-[1.1fr_.9fr] md:gap-20">
        <Fade lite={lite}>
          <Heading big><Two a="Yours in" b="four steps" /></Heading>
          <ol className="mt-10 flex flex-col gap-9">
            {STEPS.map((s, i) => (
              <li key={s.t} className="grid grid-cols-[44px_1fr] gap-4">
                <span className="l-btn-glass grid h-11 w-11 place-items-center rounded-full text-[18px] font-bold"><span className="l-accent">{i + 1}</span></span>
                <div className="min-w-0 pt-1.5">
                  <h3 className="text-[21px] font-semibold leading-tight tracking-tight">{s.t}</h3>
                  <p className="mt-2 max-w-[50ch] text-[16px] leading-relaxed text-white/65">{s.b}</p>
                  {s.list && <div className="-mt-1 [&_ul]:!mx-0"><Checks items={s.list} /></div>}
                  {s.addr && <div className="mt-4 min-w-0 max-w-full"><Address lite={lite} /></div>}
                </div>
              </li>
            ))}
          </ol>
          <Button href="#chat">Get mine built</Button>
        </Fade>
        <Fade lite={lite} className="md:sticky md:top-24">
          <div className="relative mx-auto w-[74%] max-w-[320px]">
            <Depth />
            <Phone src="/stephen/guide/" p={stephen} lite={lite} className="relative" />
          </div>
          <p className="relative z-10 mt-10 text-center text-[15px] text-white/65">Stephen's page in the Guide look.</p>
        </Fade>
      </div>
    </section>
  );
}

// What we build: two done-for-you tiers, priced by Stephen on Dec 26. Nothing here takes payment: every
// button opens the chat helper, which takes their name and how to reach them. (The self-serve builder
// isn't offered until it can match this finish.)
const WAYS: { id: string; name: string; price: string; monthly: string; line: string; items: string[]; cta: string }[] = [
  { id: "standard", name: "Standard", price: "$497", monthly: "+ $97/mo", line: "Orbit or Guide, or Simple for a lighter page, built for you from what you send.",
    items: ["Your photo cut out and placed on the page", "Your links, offers and socials set up", "The words on your page written for you", "Stats on who visits and what they tap", "Hosting and small edits included"], cta: "Get Standard" },
  { id: "signature", name: "Signature", price: "$1,497", monthly: "+ $49/mo", line: "A moving avatar of you that walks onto your page and stops their scroll.",
    items: ["Everything in Standard", "A custom moving cut-out of you, made from photos you send", "A chat helper on your page that answers questions", "Built and checked by hand, like the pages above"], cta: "Get Signature" },
];
// The voice agent: an add-on to either package (Stephen, Dec 27). Talk time is billed on its own, by the
// minute, apart from the monthly fee. The setup price is a proposal and the per-minute rate is his to set,
// so no rate is shown.
const VOICE = { price: "$497", note: "setup, plus talk time billed by the minute, apart from your monthly" };
function VoiceAddOn({ lite }: { lite: boolean }) {
  return (
    <Fade lite={lite} className="l-card mx-auto mt-6 max-w-[920px] rounded-[28px] p-6 md:grid md:grid-cols-[1.25fr_.75fr] md:items-center md:gap-12 md:p-8">
      <div>
        <p className="text-[13px] font-semibold tracking-[.16em] text-indigo-200/80">ADD-ON FOR EITHER PACKAGE</p>
        <h3 className="l-h mt-2 text-[28px] leading-tight"><span className="l-metal">Voice agent</span></h3>
        <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-white/70">Some people won't read or type. They want to ask. With a voice agent they tap Talk on your page and get answers out loud, in your own voice, even when you're busy.</p>
        <div className="[&_ul]:!mx-0 [&_ul]:!w-auto"><Checks items={["Your voice made from a short recording you send", "Answers about you and what you sell, from what you tell us", "Works on Standard or Signature"]} /></div>
      </div>
      <div className="mt-8 md:mt-0">
        <p className="flex flex-wrap items-baseline gap-x-2"><span className="l-accent text-[40px] font-bold leading-none tracking-tight tabular-nums">{VOICE.price}</span></p>
        <p className="mt-2 text-[15.5px] leading-relaxed text-white/70">{VOICE.note}</p>
        <a href="#chat" data-chat={`I'd like the voice agent (${VOICE.price} setup + talk time)`} className="l-btn l-btn-glass mt-6 w-full">Add the voice agent <Arrow /></a>
      </div>
    </Fade>
  );
}
function Ways({ lite }: { lite: boolean }) {
  return (
    <section id="ways" className="relative scroll-mt-16 px-5 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <Fade lite={lite} className="mx-auto max-w-[680px] text-center">
          <Heading big center><Two a="Pick what we" b="build for you" /></Heading>
          <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-relaxed text-white/70 [text-wrap:balance]">Both are built by us, checked on real phones and sent to you as a preview before they go live.</p>
        </Fade>
        <div className="mx-auto mt-12 grid max-w-[920px] gap-6 md:mt-16 md:grid-cols-2">
          {WAYS.map((w) => (
            <Fade key={w.id} lite={lite} className={`l-card flex flex-col rounded-[28px] p-6 md:p-8 ${w.id === "signature" ? "shadow-[0_0_0_1px_rgba(165,180,252,.45),0_30px_80px_-30px_rgba(110,80,255,.7)]" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="l-h text-[30px] leading-tight"><span className="l-metal">{w.name}</span></h3>
                {w.id === "signature" && <span className="rounded-full bg-indigo-300/15 px-3 py-1 text-[13px] font-semibold text-indigo-100 shadow-[inset_0_0_0_1px_rgba(165,180,252,.45)]">Like the pages above</span>}
              </div>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2"><span className="l-accent text-[40px] font-bold leading-none tracking-tight tabular-nums">{w.price}</span><span className="text-[16px] text-white/70">setup {w.monthly}</span></p>
              <p className="mt-5 text-[16.5px] leading-relaxed text-white/70">{w.line}</p>
              <div className="[&_ul]:!mx-0 [&_ul]:!w-auto"><Checks items={w.items} /></div>
              <div className="mt-auto pt-8">
                <a href="#chat" data-chat={`I'd like ${w.name} (${w.price} setup ${w.monthly})`} className={`l-btn w-full ${w.id === "signature" ? "l-btn-primary" : "l-btn-glass"}`}>{w.cta} <Arrow /></a>
              </div>
            </Fade>
          ))}
        </div>
        <VoiceAddOn lite={lite} />
        <p className="mx-auto mt-8 max-w-[52ch] text-center text-[15px] text-white/60">Tap any of these to tell us about you. We reply with next steps before anything is charged.</p>
      </div>
    </section>
  );
}

function Start({ lite }: { lite: boolean }) {
  return (
    <section id="start" className="relative scroll-mt-16 overflow-hidden px-5 pb-16 pt-16 md:pb-40 md:pt-20">
      <Fade lite={lite} className="relative z-[1] mx-auto max-w-[760px] text-center">
        <Heading big center><Two a="Get your page" b="started today" /></Heading>
        <p className="mx-auto mt-6 max-w-[46ch] text-[18px] leading-relaxed text-white/70 [text-wrap:balance]">Every day your link stays as it is, people who would have messaged you leave. Pick a look, send us your photos and links, and we build your page and send you a preview.</p>
        <Chips items={["Built by us, checked on real phones", "You see it before it goes live", "From $497 setup + $97/mo"]} />
        <div className="mx-auto mt-12 grid max-w-[560px] grid-cols-2 gap-4">
          {LOOKS.map((l) => (
            <a key={l.id} href="#chat" data-chat={`I'd like my page in ${l.name}`} className="l-card group overflow-hidden rounded-[22px] text-left transition-[border-color,box-shadow] hover:border-indigo-300/50 hover:shadow-[0_0_0_1px_rgba(165,180,252,.5),0_30px_80px_-30px_rgba(110,80,255,.8)]">
              <img src={SHOTS[`/${l.p.slug}/`]} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover object-top ${lite ? "" : "transition-transform duration-500 group-hover:scale-[1.04]"}`} />
              <span className="flex items-center justify-between gap-2 px-4 py-3.5"><span className="text-[18px] font-semibold tracking-tight">{l.name}</span><Arrow /></span>
            </a>
          ))}
        </div>
        <Button href="#chat" center>Get mine built</Button>
      </Fade>
    </section>
  );
}

export default function Landing() {
  const lite = useLite();
  return (
    <div className="t-orbit relative min-h-screen overflow-x-clip text-white [&_li]:[text-wrap:pretty] [&_p]:[text-wrap:pretty]">
      <Stars lite={lite} />
      <div aria-hidden="true" className="l-nebula" />
      <div className="relative z-[1]">
        <Header />
        <main>
          <Hero lite={lite} />
          <Avatar lite={lite} />
          <Demo lite={lite} />
          <Does lite={lite} />
          <Examples lite={lite} />
          <Looks lite={lite} />
          <How lite={lite} />
          <Ways lite={lite} />
          <Start lite={lite} />
        </main>
        <footer className="border-t border-white/[.08] px-5 pb-28 pt-10 text-[14px] text-white/55 md:pb-10">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <span className="flex items-center gap-2.5 text-white/80"><img src="/media/stephen/logo.webp" alt="" width={26} height={26} className="h-6 w-6" />Helping Hands Systems, <span className="l-accent">powered by RivRyn</span></span>
          </div>
        </footer>
      </div>
      <ChatWidget name="HHS helper" avatar={MONKEY} page="home" lite={lite} whatsapp={HHS_WHATSAPP} topics={LANDING_TOPICS}
        greeting="Hi! I can tell you what a link-in-bio page is, how it works and what it costs. Pick a question or type your own." />
    </div>
  );
}
