import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import type { BioPage, Chapter } from "../types";
import { Arrow, CONTACT_COLOR, MadeWith, PlatformIcon, Person, ext, nameFont, personRatio, useLite } from "../shared";

// GUIDE: the free thing comes first. The person stands in a beam of light under water, and the
// page dives down through their guide one chapter at a time, then their products, then how to reach them.
// Built from Shayne's Hydrogen Water 101 page. Reads only the BioPage file.

const BUBBLES = Array.from({ length: 18 }, (_, i) => ({ l: (i * 37) % 100, s: 6 + ((i * 13) % 22), d: 9 + ((i * 7) % 10), del: -((i * 1.7) % 12), o: 0.25 + ((i * 11) % 40) / 100 }));

function Water({ lite }: { lite: boolean }) {
  const { scrollYProgress } = useScroll();
  const dark = useTransform(scrollYProgress, [0, 1], [0, 0.75]);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0e4a73_0%,#06223a_38%,#020c18_100%)]" />
      <div className="g-beam absolute -top-[10%] left-1/2 h-[90vh] w-[120vw] -translate-x-1/2 bg-[conic-gradient(from_180deg_at_50%_0%,transparent_160deg,rgba(111,211,255,.18)_172deg,rgba(234,246,252,.22)_180deg,rgba(111,211,255,.18)_188deg,transparent_200deg)] blur-[6px]" />
      {!lite && BUBBLES.map((b, i) => (
        <span key={i} className="g-bub absolute bottom-[-40px] rounded-full border border-cyan-200/40 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,.4),rgba(111,211,255,.08)_55%,transparent_70%)]"
          style={{ left: `${b.l}%`, width: b.s, height: b.s, ["--d" as string]: `${b.d}s`, ["--del" as string]: `${b.del}s`, ["--o" as string]: b.o }} />
      ))}
      <motion.div style={{ opacity: lite ? 0.4 : dark }} className="absolute inset-0 bg-[#010810]" />
    </div>
  );
}

function Hero({ p, lite }: { p: BioPage; lite: boolean }) {
  const o = p.offer;
  return (
    <section id="top" className="relative overflow-hidden pt-[clamp(18px,4vh,48px)]">
      <h1 className="pointer-events-none relative z-0 select-none text-center font-display font-black uppercase leading-[0.8]">
        <span className="gname-a block" style={{ fontSize: nameFont(p, 20, 70, 230) }}>{p.first}</span>
        <span className="gname-b block" style={{ fontSize: nameFont(p, 20, 70, 230) }}>{p.last}</span>
      </h1>
      {/* A cut-out stands in front of the name on purpose; a round photo or initials starts just below it so the last name reads. */}
      <div className={`relative z-[1] mx-auto ${p.walk || p.cutout ? "-mt-[clamp(110px,24vw,280px)]" : "-mt-[clamp(60px,calc(20.8vw-16px),106px)]"} h-[clamp(430px,112vw,660px)] w-full max-w-[720px]`}>
        <div aria-hidden="true" className="absolute bottom-[4%] left-1/2 h-16 w-[56%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(111,211,255,.45),transparent)] blur-md" />
        <div className="absolute bottom-[6%] left-1/2 h-[92%] -translate-x-1/2" style={{ aspectRatio: personRatio(p) }}>
          <Person p={p} lite={lite} />
        </div>
      </div>
      <div className="relative z-10 mx-auto max-w-[640px] px-5 pb-10 text-center">
        <p className="text-balance text-[17px] leading-snug text-[#d7e9f5]"><strong className="text-white">{p.tagline}</strong><span className="block text-[15px] text-[#9fb6c8]">{p.town}</span></p>
        {o ? (
          <a href={o.href} {...ext(o.href)} className="gsheen group relative mt-6 block overflow-hidden rounded-[14px] bg-[linear-gradient(180deg,var(--a),var(--a2))] px-5 py-4 text-left text-[#02101c] shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_16px_44px_-12px_rgba(42,166,221,.8)]">
            <span className="block text-[13px] font-bold uppercase tracking-[0.1em]">{o.kicker}</span>
            <span className="mt-0.5 flex items-center justify-between gap-3 text-[22px] font-bold leading-tight">{o.title}<Arrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></span>
          </a>
        ) : null}
        <a href={p.contact.href} {...ext(p.contact.href)} className={`mt-3 flex min-h-[52px] items-center justify-center rounded-[10px] px-5 font-semibold text-white ${o ? "shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.3)] hover:shadow-[inset_0_0_0_1.5px_var(--a)]" : ""}`} style={o ? undefined : { background: CONTACT_COLOR[p.contact.kind] }}>
          {p.contact.label}
        </a>
      </div>
    </section>
  );
}

// The dive: a depth gauge on the left fills as you scroll past each chapter.
function Dive({ p, lite }: { p: BioPage; lite: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const stops: Chapter[] = p.offer?.chapters ?? p.items.map((it) => ({ title: it.name, line: it.line, href: it.href }));
  const depth = useTransform(scrollYProgress, (v) => `${Math.round(v * stops.length * 10)} m`);
  return (
    <section ref={ref} id="dive" className="relative px-5 py-10 md:py-16">
      <div className="mx-auto max-w-[760px]">
        <p className="text-[14px] font-semibold uppercase tracking-[0.1em] text-[var(--a)]">{p.offer ? p.offer.kicker : "Start here"}</p>
        <h2 className="mt-2 font-sans text-[clamp(38px,8vw,64px)] font-bold leading-[0.98] tracking-[-0.035em] [text-shadow:0_0_40px_rgba(42,166,221,.35)]">{p.offer ? p.offer.title : p.itemsTitle}</h2>
        {p.offer && <p className="mt-3 max-w-[54ch] text-[17px] leading-relaxed text-[#d7e9f5]">{p.offer.line}</p>}
        <div className="relative mt-8 grid grid-cols-[10px_1fr] gap-3 md:mt-10 md:grid-cols-[64px_1fr] md:gap-4">
          <div aria-hidden="true" className="relative">
            <div className="sticky top-24 flex h-[60vh] max-h-[460px] flex-col items-center">
              <div className="relative w-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div style={{ scaleY: lite ? 1 : fill }} className="absolute inset-0 origin-top bg-[linear-gradient(180deg,#eaf6fc,var(--a)_40%,var(--a2))] shadow-[0_0_14px_rgba(111,211,255,.9)]" />
              </div>
              <motion.span className="mt-2 hidden font-mono text-[13px] text-[#9fb6c8] md:block">{lite ? "" : depth}</motion.span>
            </div>
          </div>
          <ol className="flex flex-col border-t border-white/10">
            {stops.map((c, i) => (
              <motion.li key={c.title} initial={lite ? false : { opacity: 0, x: 18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-12% 0px" }} transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}>
                <a href={c.href} {...ext(c.href)} className="group relative flex items-center gap-3 border-b border-white/10 py-4 pr-0.5 md:gap-4 md:py-5 transition-colors hover:bg-[radial-gradient(60%_100%_at_0%_50%,rgba(111,211,255,.12),transparent)]">
                  <span className="w-7 shrink-0 font-display text-[44px] md:w-9 md:text-[52px] font-black leading-none text-[var(--a)] [text-shadow:0_0_24px_rgba(111,211,255,.6)]">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[18px] font-bold leading-tight text-white md:text-[19px]">{c.title}</span>
                    <span className="mt-1 block text-[15px] leading-snug text-[#d7e9f5]">{c.line}</span>
                    {c.time && <span className="mt-1 block text-[13px] text-[#9fb6c8]">{c.time}</span>}
                  </span>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--a2)] text-[#02101c] transition-transform group-hover:translate-x-1 md:h-10 md:w-10"><Arrow /></span>
                </a>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Pick({ p }: { p: BioPage }) {
  const [got, set] = useState<string | null>(null);
  if (!p.quiz) return null;
  const it = p.items.find((x) => x.id === got);
  return (
    <section className="relative px-5 py-10 md:py-14">
      <div className="mx-auto max-w-[640px] text-center">
        <h2 className="text-balance text-[clamp(28px,6vw,44px)] font-bold leading-[1.05] tracking-[-0.03em]">{p.quiz.q}</h2>
        <div className="mx-auto mt-6 flex max-w-[460px] flex-col gap-2 text-left" role="group">
          {p.quiz.answers.map((a) => (
            <button key={a.label} type="button" aria-pressed={got === a.item} onClick={() => set(a.item)}
              className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[6px] px-4 py-3 text-[16px] font-semibold leading-snug transition-colors ${got === a.item ? "bg-[var(--a)] text-[#02101c]" : "bg-white/[.05] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)] hover:shadow-[inset_0_0_0_1px_var(--a)]"}`}>{a.label}<Arrow /></button>
          ))}
        </div>
        {it && (
          <motion.a key={it.id} href={`#item-${it.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="gglass mx-auto mt-6 flex max-w-[460px] items-center gap-4 rounded-[16px] p-4 text-left">
            {it.image && <img src={it.image} alt="" className="h-20 w-20 object-contain" />}
            <span className="flex-1"><span className="block text-[13px] text-[#9fb6c8]">Start with</span><span className="block text-[20px] font-bold">{it.name}</span>{it.price && <span className="block text-[15px] text-[var(--a)]">{it.price}</span>}</span>
            <Arrow />
          </motion.a>
        )}
      </div>
    </section>
  );
}

// The shelf: each product floats in the water with light under it. Rows, not boxes.
function Shelf({ p, lite }: { p: BioPage; lite: boolean }) {
  return (
    <section id="shelf" className="relative px-5 py-10 md:py-16">
      <div className="mx-auto max-w-[900px]">
        <h2 className="text-[clamp(38px,8vw,64px)] font-bold leading-[0.98] tracking-[-0.035em]">{p.itemsTitle}</h2>
        <ul className="mt-6 divide-y md:mt-8 divide-white/10 border-y border-white/10">
          {p.items.map((it, i) => (
            <li key={it.id} id={`item-${it.id}`} className="scroll-mt-20">
              <a href={it.href} {...ext(it.href)} className="group grid grid-cols-[84px_1fr] items-center gap-4 py-5 md:grid-cols-[180px_1fr_auto] md:gap-8 md:py-6">
                <span className="relative grid aspect-square place-items-center">
                  <span aria-hidden="true" className="absolute bottom-[6%] h-[18%] w-[70%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(111,211,255,.5),transparent)] blur-[4px]" />
                  {it.image
                    ? <motion.img src={it.image} alt="" loading="lazy" animate={lite ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4 + (i % 3), repeat: Infinity, ease: "easeInOut" }} className="relative h-[88%] w-[88%] object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,.5)]" />
                    : <span className="relative font-display text-5xl font-black text-[var(--a)]">{it.name[0]}</span>}
                </span>
                <span className="min-w-0">
                  <span className="block text-[19px] font-bold leading-tight text-white group-hover:text-[var(--a)] md:text-[26px]">{it.name}</span>
                  <span className="mt-1 block text-[14.5px] leading-snug text-[#d7e9f5] md:text-[16px]">{it.line}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
                    {it.price && <span className="font-semibold text-[var(--a)]">{it.price}</span>}
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white md:hidden">{it.cta}<Arrow className="h-3.5 w-3.5" /></span>
                  </span>
                </span>
                <span className="hidden items-center gap-2 font-semibold text-white md:inline-flex">{it.cta}<span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--a2)] text-[#02101c] transition-transform group-hover:translate-x-1"><Arrow /></span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Reach({ p }: { p: BioPage }) {
  return (
    <section id="reach" className="relative px-5 pb-12 pt-4 md:pb-16">
      <div className="gglass mx-auto max-w-[520px] rounded-[22px] p-5">
        <div className="flex items-center gap-3">
          <img src={p.portrait} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover ring-2 ring-[var(--a)]/60" />
          <div><p className="text-[18px] font-bold">{p.first} {p.last}</p><p className="text-[14px] text-[#9fb6c8]">{p.kind === "business" ? p.town : `${p.business} · ${p.town}`}</p></div>
        </div>
        <a href={p.contact.href} {...ext(p.contact.href)} className="mt-5 flex min-h-[54px] items-center justify-center rounded-[10px] text-[16px] font-semibold text-white" style={{ background: CONTACT_COLOR[p.contact.kind] }}>{p.contact.label}</a>
        <p className="mt-1.5 text-center text-[13px] text-[#9fb6c8]">{p.contact.detail}</p>
        {p.extra?.map((x) => (
          <a key={x.label} href={x.href} {...(x.download ? { download: "" } : ext(x.href))} className="mt-2 flex min-h-[48px] items-center justify-center rounded-[10px] text-[15px] font-semibold text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,.28)] hover:shadow-[inset_0_0_0_1.5px_var(--a)]">{x.label}</a>
        ))}
        {p.socials.length > 0 && (
          <ul className="mt-5 flex justify-center gap-1.5" aria-label="Follow">
            {p.socials.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener" aria-label={`${s.platform} ${s.handle}`} className="grid h-11 w-11 place-items-center rounded-full text-white/85 hover:text-[var(--a)]"><PlatformIcon p={s.platform} className="h-5 w-5" /></a></li>)}
          </ul>
        )}
      </div>
      {p.about && <p className="mx-auto mt-8 max-w-[520px] text-center text-[17px] leading-relaxed text-[#d7e9f5]">{p.about}</p>}
    </section>
  );
}

export default function Guide({ p }: { p: BioPage }) {
  const lite = useLite();
  return (
    <div className="t-guide relative min-h-screen overflow-x-clip font-sans text-white" style={{ ["--a" as string]: p.colors?.a ?? "#6fd3ff", ["--a2" as string]: p.colors?.b ?? "#2aa6dd" }}>
      <Water lite={lite} />
      <div className="relative z-[1]">
        <Hero p={p} lite={lite} />
        <Dive p={p} lite={lite} />
        <Pick p={p} />
        {p.offer?.chapters?.length ? <Shelf p={p} lite={lite} /> : null}
        <Reach p={p} />
        <footer className="px-6 pb-10 text-center text-[13px] text-[#9fb6c8]">
          {p.disclosure && <p className="mx-auto mb-4 max-w-[60ch]">{p.disclosure}</p>}
          <p>© {p.kind === "business" ? p.business : `${p.first} ${p.last} · ${p.business}`}</p>
          <MadeWith className="mt-3 text-[#d7e9f5]" />
        </footer>
      </div>
    </div>
  );
}
