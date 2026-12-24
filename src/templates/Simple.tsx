import type { ReactNode } from "react";
import type { BioPage } from "../types";
import { Arrow, CONTACT_COLOR, MadeWith, PlatformIcon, ext } from "../shared";

// SIMPLE: the plain-and-fast look. A big photo with the name set bold across it, one main button,
// then everything else as clean cards with a picture, a name and a line. No moving avatar, no
// scroll effects, so it costs nothing extra to make and loads fast on any phone.
// Modeled on Busta Golfs' page. Reads only the BioPage file.

function Thumb({ src, name }: { src?: string; name: string }) {
  return src
    ? <img src={src} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-[12px] bg-white/5 object-cover" />
    : <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-[12px] font-display text-[28px] font-black uppercase text-[#05070d]" style={{ background: "linear-gradient(150deg,var(--a),var(--a2))" }}>{name[0] ?? "•"}</span>;
}

function Card({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} {...ext(href)} className="s-card group flex min-h-[76px] items-center gap-4 rounded-[18px] p-3 pr-4">
      {children}
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[.07] text-white transition-transform group-hover:translate-x-0.5"><Arrow className="h-4 w-4" /></span>
    </a>
  );
}

export default function Simple({ p }: { p: BioPage }) {
  const name = `${p.first} ${p.last}`;
  const o = p.offer;
  return (
    <div className="t-simple relative min-h-screen overflow-x-clip font-sans text-white" style={{ ["--a" as string]: p.colors?.a ?? "#7dd3fc", ["--a2" as string]: p.colors?.b ?? "#7c3aed" }}>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -left-[30%] -top-[20%] h-[70vh] w-[90vw] rounded-full opacity-[.22] blur-[90px]" style={{ background: "var(--a)" }} />
        <div className="absolute -bottom-[25%] -right-[30%] h-[70vh] w-[90vw] rounded-full opacity-[.18] blur-[100px]" style={{ background: "var(--a2)" }} />
      </div>

      <main className="relative z-[1] mx-auto max-w-[520px] px-5 pb-10 pt-5">
        <section id="top" className="relative">
          <div className="relative overflow-hidden rounded-[28px] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
            {p.portrait
              ? <img src={p.portrait} alt={name} className="aspect-[4/5] w-full object-cover object-top" />
              : <div className="grid aspect-[4/5] w-full place-items-center font-display text-[120px] font-black uppercase text-white/25" style={{ background: "linear-gradient(160deg,var(--a2),#0b0e1a 70%)" }}>{(p.first[0] ?? "") + (p.last[0] ?? "")}</div>}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(180deg,transparent,rgba(5,7,13,.65)_45%,#05070d)]" />
            <h1 className="absolute inset-x-0 bottom-0 px-5 pb-4 font-display font-black uppercase leading-[0.82] [text-wrap:balance]">
              <span className="block text-[clamp(54px,17vw,92px)]">{p.first}</span>
              <span className="s-name block text-[clamp(54px,17vw,92px)]">{p.last}</span>
            </h1>
          </div>
          <p className="mt-5 text-[17px] leading-snug text-white/90 [text-wrap:pretty]">{p.tagline}</p>
          <p className="mt-1 text-[15px] text-white/60">{p.kind === "business" ? p.town : `${p.business} · ${p.town}`}</p>
          <a href={p.contact.href} {...ext(p.contact.href)} className="mt-5 flex min-h-[56px] items-center justify-center gap-2 rounded-[14px] px-5 text-[17px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_16px_40px_-16px_rgba(0,0,0,.8)]" style={{ background: CONTACT_COLOR[p.contact.kind] }}>
            {p.contact.label}<Arrow className="h-4 w-4" />
          </a>
          {p.socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Follow">
              {p.socials.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener" aria-label={`${s.platform} ${s.handle}`} className="s-card grid h-12 w-12 place-items-center rounded-full text-white/90 hover:text-[var(--a)]"><PlatformIcon p={s.platform} className="h-5 w-5" /></a></li>
              ))}
            </ul>
          )}
        </section>

        {o && (
          <section className="mt-10">
            <a href={o.href} {...ext(o.href)} className="group block rounded-[20px] p-5 text-[#05070d] shadow-[inset_0_1px_0_rgba(255,255,255,.5),0_18px_44px_-18px_var(--a2)]" style={{ background: "linear-gradient(150deg,var(--a),var(--a2))" }}>
              <span className="block text-[13px] font-bold uppercase tracking-[0.12em] opacity-80">{o.kicker}</span>
              <span className="mt-1 flex items-center justify-between gap-3 text-[22px] font-bold leading-tight">{o.title}<Arrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></span>
              <span className="mt-1.5 block text-[15px] leading-snug opacity-85">{o.line}</span>
            </a>
          </section>
        )}

        <section className="mt-10">
          <h2 className="font-display text-[34px] font-black uppercase leading-none">{p.itemsTitle}</h2>
          <ul className="mt-5 flex flex-col gap-3">
            {p.items.map((it) => (
              <li key={it.id}>
                <Card href={it.href}>
                  <Thumb src={it.image} name={it.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold leading-tight">{it.name}</span>
                    <span className="mt-1 block text-[14.5px] leading-snug text-white/65">{it.line}</span>
                    {it.price && <span className="mt-1 block text-[14.5px] font-semibold text-[var(--a)]">{it.price}</span>}
                  </span>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        {(p.links?.length || p.extra?.length) ? (
          <section className="mt-10">
            <h2 className="font-display text-[34px] font-black uppercase leading-none">More from me</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {p.links?.map((l) => (
                <li key={l.href}><Card href={l.href}><span className="min-w-0 flex-1 pl-1"><span className="block text-[17px] font-semibold leading-tight">{l.label}</span><span className="mt-1 block text-[14.5px] leading-snug text-white/65">{l.note}</span></span></Card></li>
              ))}
              {p.extra?.map((x) => (
                <li key={x.href}><Card href={x.href}><span className="min-w-0 flex-1 pl-1 text-[17px] font-semibold leading-tight">{x.label}</span></Card></li>
              ))}
            </ul>
          </section>
        ) : null}

        {p.about && <p className="mt-10 text-[16.5px] leading-relaxed text-white/75 [text-wrap:pretty]">{p.about}</p>}

        <footer className="mt-12 text-center text-[13px] text-white/55">
          {p.disclosure && <p className="mx-auto mb-4 max-w-[60ch] text-[14px] leading-relaxed">{p.disclosure}</p>}
          <p className="text-[14px]">© {p.kind === "business" ? p.business : `${name} · ${p.business}`}</p>
          <MadeWith className="mt-3 text-white/80" />
        </footer>
      </main>
    </div>
  );
}
