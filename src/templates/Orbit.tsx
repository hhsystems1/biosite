import { useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import type { BioPage, Item } from "../types";
import { Arrow, CONTACT_COLOR, MadeWith, PlatformIcon, SunMark, Person, ext, nameFont, personRatio, useLite, useSize } from "../shared";
import Stars from "./Stars";

// ORBIT: the person stands in the middle of a dark sky with the things they do circling them.
// Built from Stephen's own intro page. Reads only the BioPage file.

const ring = (w: number, h: number) => {
  const card = w < 400 ? 84 : w < 640 ? 92 : 128;
  const rx = Math.min(w / 2 - card / 2 - 4, 340);
  return { card, rx, ry: rx * 0.22, cx: w / 2, cy: h * 0.7 };
};

function Mark({ it, className = "" }: { it: Item; className?: string }) {
  if (it.glyph === "sun") return <SunMark className={`${className} drop-shadow-[0_0_16px_rgba(251,191,36,.7)]`} />;
  if (!it.mark && it.image) return <img src={it.image} alt="" draggable={false} className={`${className} rounded-[16px] object-cover shadow-[0_0_24px_var(--a)]`} />;
  if (it.mark) return <img src={it.mark} alt="" draggable={false} className={`${className} object-contain`} style={{ filter: `drop-shadow(0 0 14px ${it.glow ?? "rgba(56,189,248,.7)"})` }} />;
  return <span className={`${className} grid place-items-center font-display text-3xl font-black text-sky-200`}>{it.name[0]}</span>;
}

function Orbiter({ it, i, n, angle, size }: { it: Item; i: number; n: number; angle: MotionValue<number>; size: { w: number; h: number } }) {
  const { card, rx, ry, cx, cy } = ring(size.w, size.h);
  const a = useTransform(angle, (t) => t + (i * Math.PI * 2) / n);
  const x = useTransform(a, (t) => cx + rx * Math.sin(t) - card / 2);
  const y = useTransform(a, (t) => cy + ry * Math.cos(t) - card * 0.45);
  const depth = useTransform(a, (t) => (Math.cos(t) + 1) / 2);
  const scale = useTransform(depth, [0, 1], [0.6, 1]);
  const opacity = useTransform(depth, [0, 1], [0.4, 1]);
  const zIndex = useTransform(depth, (d) => (d > 0.5 ? 30 : 4));
  return (
    <motion.a href={`#do-${it.id}`} style={{ x, y, scale, opacity, zIndex, width: card }} draggable={false}
      className="group absolute left-0 top-0 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--a)]" aria-label={`${it.name}: ${it.line}`}>
      <span className="relative grid aspect-[4/3] place-items-center">
        <span aria-hidden="true" className="absolute inset-[10%] rounded-full opacity-80 blur-[14px]" style={{ background: `radial-gradient(closest-side, ${it.glow ?? "rgba(56,189,248,.6)"}, transparent)` }} />
        <Mark it={it} className="relative h-[86%] w-[86%] transition-transform duration-200 group-hover:scale-110" />
      </span>
      <span className="mt-1 block text-center font-display text-[11px] font-bold uppercase leading-tight tracking-[0.08em] text-white [text-shadow:0_0_12px_var(--a2)] md:text-[14px] md:tracking-[0.14em]">{it.name}</span>
    </motion.a>
  );
}

function Hero({ p, lite }: { p: BioPage; lite: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const size = useSize(stage, { w: 390, h: 560 });
  const angle = useMotionValue(0);
  const drag = useRef<{ x: number; id: number; moved: boolean } | null>(null);
  const speed = useRef(0.00022);
  useAnimationFrame((_, dt) => { if (!lite && !drag.current) angle.set(angle.get() + speed.current * Math.min(dt, 50)); });
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const rotY = useSpring(useTransform(tx, [-1, 1], [-9, 9]), { stiffness: 60, damping: 16 });
  const rotX = useSpring(useTransform(ty, [-1, 1], [4, -4]), { stiffness: 60, damping: 16 });
  const onMove = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    tx.set(((e.clientX - r.left) / r.width) * 2 - 1); ty.set(((e.clientY - r.top) / r.height) * 2 - 1);
    const d = drag.current;
    if (d && d.id === e.pointerId) { const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; angle.set(angle.get() + dx / 160); d.x = e.clientX; }
  };
  // A cut-out stands in front of the name on purpose. A round photo or initials would hide the last name,
  // so without a cut-out the stage starts just below the name.
  const n = p.items.length;
  const { card, rx, ry, cx, cy } = ring(size.w, size.h);
  return (
    <section id="top" className="relative overflow-hidden pt-16">
      <motion.h1 style={{ y: lite ? 0 : nameY }} className="pointer-events-none relative z-0 select-none text-center font-display font-black uppercase leading-[0.8]">
        <span className="name-a block" style={{ fontSize: nameFont(p, 21, 72, 240) }}>{p.first}</span>
        <span className="name-b block" style={{ fontSize: nameFont(p, 21, 72, 240) }}>{p.last}</span>
      </motion.h1>
      <div ref={stage} onPointerMove={onMove}
        onPointerDown={(e) => { if (e.pointerType !== "mouse" || e.button === 0) drag.current = { x: e.clientX, id: e.pointerId, moved: false }; }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        style={{ touchAction: "pan-y" }}
        className={`relative z-[1] ${p.walk || p.cutout ? "-mt-[clamp(120px,26vw,300px)]" : "-mt-[clamp(50px,calc(19vw-26px),96px)]"} h-[clamp(420px,106vw,680px)] select-none`}>
        {/* the ring of light they stand in */}
        <div aria-hidden="true" className="absolute rounded-[50%] border shadow-[0_0_60px_color-mix(in_srgb,var(--a)_25%,transparent),inset_0_0_40px_color-mix(in_srgb,var(--a2)_25%,transparent)]"
          style={{ left: cx - rx, top: cy - ry, width: rx * 2, height: ry * 2, borderColor: "color-mix(in srgb, var(--a) 30%, transparent)" }} />
        <div aria-hidden="true" className="absolute left-1/2 top-[64%] h-20 w-[46%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--a2)_60%,transparent),transparent)] blur-md" />
        <motion.div style={{ rotateY: lite ? 0 : rotY, rotateX: lite ? 0 : rotX, transformPerspective: 900, aspectRatio: personRatio(p), x: "-50%" }}
          className="absolute bottom-[27%] left-1/2 z-20 h-[67%]">
          <motion.div animate={lite ? undefined : { y: [0, -10, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }} className="h-full">
            <Person p={p} lite={lite} />
          </motion.div>
        </motion.div>
        {lite
          ? p.items.map((it, i) => {
              const a = (i * Math.PI * 2) / n + 0.6;
              return (
                <a key={it.id} href={`#do-${it.id}`} className="absolute block text-center" style={{ left: cx + rx * Math.sin(a) - card / 2, top: cy + ry * Math.cos(a) - card * 0.45, width: card, zIndex: Math.cos(a) > 0 ? 30 : 4 }}>
                  <span className="grid aspect-[4/3] place-items-center"><Mark it={it} className="h-[80%] w-[80%]" /></span>
                  <span className="block font-display text-[11px] font-bold uppercase leading-tight tracking-[0.08em] text-white">{it.name}</span>
                </a>
              );
            })
          : p.items.map((it, i) => <Orbiter key={it.id} it={it} i={i} n={n} angle={angle} size={size} />)}
      </div>
      <div className="relative z-30 mx-auto max-w-[560px] px-5 pb-12 pt-2 text-center">
        <p className="text-balance font-serif text-[24px] leading-[1.2] text-white md:text-[32px]">{p.tagline}</p>
        <p className="mt-2 text-[15px] text-mist">{p.business} · {p.town}</p>
        <a href={p.contact.href} {...ext(p.contact.href)} className="sheen relative mt-6 flex min-h-[56px] items-center justify-center gap-2 rounded-[6px] px-5 text-[17px] font-semibold text-white shadow-[0_14px_40px_-14px_rgba(37,211,102,.7)]" style={{ background: CONTACT_COLOR[p.contact.kind] }}>
          {p.contact.label}
        </a>
        <p className="mt-2 text-[13px] text-mist">{p.contact.detail}</p>
      </div>
    </section>
  );
}

// What they do: a line of light runs down the page and each thing lights up as it arrives.
function What({ p, lite }: { p: BioPage; lite: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 65%"] });
  return (
    <section ref={ref} id="what" className="relative px-5 pb-14 pt-4 md:pb-20">
      <div className="mx-auto max-w-[1000px]">
        <h2 className="font-display text-[48px] font-black uppercase leading-[0.85] sm:text-[56px] md:text-center md:text-[92px]">{p.itemsTitle}</h2>
        <div className="relative mt-8 md:mt-14">
          <div aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-white/10 md:left-1/2" />
          <motion.div aria-hidden="true" style={{ scaleY: lite ? 1 : scrollYProgress }} className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-[linear-gradient(180deg,var(--a),var(--a2))] shadow-[0_0_18px_var(--a2)] md:left-1/2" />
          <ul className="flex flex-col gap-10 md:gap-20">
            {p.items.map((it, i) => {
              const right = i % 2 === 1;
              return (
                <li key={it.id} id={`do-${it.id}`} className={`relative scroll-mt-24 pl-8 md:w-1/2 md:pl-0 ${right ? "md:ml-auto md:pl-14" : "md:pr-14"}`}>
                  <span aria-hidden="true" className={`absolute left-[5px] top-8 h-3.5 w-3.5 rounded-full bg-[var(--a)] shadow-[0_0_18px_4px_var(--a)] ${right ? "md:-left-[7px]" : "md:left-auto md:-right-[7px]"}`} />
                  <motion.article initial={lite ? false : { opacity: 0.5, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-15% 0px" }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="glass rounded-[22px] p-2.5">
                    {it.image && <div className={`aspect-[16/10] overflow-hidden rounded-[14px] ring-1 ring-white/10 ${it.fit ? "grid place-items-center bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--a2)_35%,transparent),#081428_70%)]" : ""}`}><img src={it.image} alt="" loading="lazy" className={it.fit ? "w-[62%] object-contain drop-shadow-[0_0_24px_var(--a2)]" : "h-full w-full object-cover"} /></div>}
                    <div className="px-2 pb-2 pt-3.5">
                      <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--a)]">0{i + 1}</p>
                      <h3 className="mt-1 font-display text-[32px] font-black uppercase leading-[0.9] md:text-[42px]">{it.name}</h3>
                      <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-mist">{it.line}{it.price && <span className="text-white"> {it.price}</span>}</p>
                      <a href={it.href} {...ext(it.href)} className="group mt-3 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[var(--a)]">{it.cta}<span className="transition-transform group-hover:translate-x-1"><Arrow /></span></a>
                    </div>
                  </motion.article>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// One question that points the visitor to the right thing.
function Pick({ p }: { p: BioPage }) {
  const [got, set] = useState<string | null>(null);
  if (!p.quiz) return null;
  const it = p.items.find((x) => x.id === got);
  return (
    <section className="relative px-5 py-10 md:py-16">
      <div className="glass sheen mx-auto max-w-[640px] rounded-[22px] px-5 py-7 md:px-10 md:py-10">
        <h2 className="text-balance font-serif text-[28px] leading-[1.12] text-white md:text-[40px]">{p.quiz.q}</h2>
        <div className="mt-6 flex flex-col gap-2.5" role="group">
          {p.quiz.answers.map((a) => (
            <button key={a.label} type="button" aria-pressed={got === a.item} onClick={() => set(a.item)}
              className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[10px] px-4 py-3 text-left text-[16px] font-semibold leading-snug transition-colors ${got === a.item ? "bg-[var(--a)] text-[#04060c]" : "bg-white/[.06] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] hover:bg-white/10"}`}>
              {a.label}<Arrow />
            </button>
          ))}
        </div>
        {it && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 border-t border-white/10 pt-5">
            <p className="text-[14px] text-mist">Start with</p>
            <p className="font-display text-[32px] font-black uppercase leading-none">{it.name}</p>
            <p className="mt-2 text-[15px] text-mist">{it.line}</p>
            <a href={`#do-${it.id}`} className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-semibold text-[var(--a)]">See it <Arrow /></a>
          </motion.div>
        )}
      </div>
    </section>
  );
}

function Reach({ p }: { p: BioPage }) {
  return (
    <section id="reach" className="relative px-5 pb-14 pt-4 md:pb-20">
      <div className="mx-auto max-w-[520px]">
        {p.about && <p className="mb-10 text-balance font-serif text-[26px] leading-[1.18] text-white md:text-[36px]">{p.about}</p>}
        <div className="glass rounded-[24px] p-5">
          <div className="flex items-center gap-3">
            <img src={p.portrait} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover ring-2 ring-[var(--a)]" />
            <div><p className="text-[18px] font-semibold">{p.first} {p.last}</p><p className="text-[14px] text-mist">{p.kind === "business" ? p.town : `${p.business} · ${p.town}`}</p></div>
          </div>
          <a href={p.contact.href} {...ext(p.contact.href)} className="mt-5 flex min-h-[54px] items-center justify-center rounded-[6px] text-[16px] font-semibold text-white" style={{ background: CONTACT_COLOR[p.contact.kind] }}>{p.contact.label}</a>
          <p className="mt-1.5 text-center text-[13px] text-mist">{p.contact.detail}</p>
          {p.extra?.map((x) => (
            <a key={x.label} href={x.href} {...(x.download ? { download: "" } : ext(x.href))} className="mt-2 flex min-h-[48px] items-center justify-center rounded-[6px] text-[15px] font-semibold text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)] hover:shadow-[inset_0_0_0_1px_var(--a)]">{x.label}</a>
          ))}
          {p.socials.length > 0 && (
            <ul className="mt-5 flex justify-center gap-2" aria-label="Follow">
              {p.socials.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener" aria-label={`${s.platform} ${s.handle}`} className="grid h-11 w-11 place-items-center rounded-full text-white/85 hover:text-white"><PlatformIcon p={s.platform} className="h-5 w-5" /></a></li>)}
            </ul>
          )}
        </div>
        {p.links && (
          <ul className="mt-6 flex flex-col gap-2.5">
            {p.links.map((l) => (
              <li key={l.label}><a href={l.href} {...ext(l.href)} className="glass group flex items-center gap-4 rounded-[16px] px-5 py-4">
                <span className="flex-1"><span className="block text-[16px] text-white group-hover:text-[var(--a)]">{l.label}</span><span className="block text-[13px] text-mist">{l.note}</span></span>
                <span className="text-[var(--a)] transition-transform group-hover:translate-x-1"><Arrow /></span>
              </a></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function Orbit({ p }: { p: BioPage }) {
  const lite = useLite();
  return (
    <div className="t-orbit relative min-h-screen overflow-x-clip text-white" style={{ ["--a" as string]: p.colors?.a ?? "#7dd3fc", ["--a2" as string]: p.colors?.b ?? "#7c3aed" }}>
      <Stars lite={lite} />
      <div className="relative z-[1]">
        <Hero p={p} lite={lite} />
        <What p={p} lite={lite} />
        <Pick p={p} />
        <Reach p={p} />
        <footer className="border-t border-white/10 px-6 py-10 text-center text-[13px] text-mist">
          {p.disclosure && <p className="mx-auto mb-4 max-w-[60ch]">{p.disclosure}</p>}
          <p>© {p.kind === "business" ? p.business : `${p.first} ${p.last} · ${p.business}`}</p>
          <MadeWith className="mt-3 text-[var(--a)]" />
        </footer>
      </div>
    </div>
  );
}
