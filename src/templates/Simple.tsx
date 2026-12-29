import type { ReactNode } from "react";
import type { BioPage } from "../types";
import { Arrow, CONTACT_COLOR, MadeWith, PlatformIcon, ext, nameFont } from "../shared";

// SIMPLE: the plain-and-fast look. A big photo with the name set bold across it, one main button,
// then everything else as clean cards with a picture, a name and a line. No moving avatar, no
// scroll effects, so it costs nothing extra to make and loads fast on any phone.
// Modeled on Busta Golfs' page. On a wide screen the photo sits left and the cards right.
// Reads only the BioPage file.

const LinkMark = () => (
  <span aria-hidden="true" className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-[14px] text-[var(--a)]" style={{ background: "color-mix(in srgb, var(--a) 14%, transparent)" }}>
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>
  </span>
);

function Thumb({ src, name, contain, eager }: { src?: string; name: string; contain?: boolean; eager?: boolean }) {
  return src
    ? <img src={src} alt="" loading={eager ? "eager" : "lazy"} className={`h-[72px] w-[72px] shrink-0 rounded-[14px] bg-white/[.06] ${contain ? "object-contain p-1" : "object-cover object-center"}`} />
    : <span aria-hidden="true" className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-[14px] font-display text-[32px] font-black uppercase text-[#05070d]" style={{ background: "linear-gradient(150deg,var(--a),var(--a2))" }}>{name[0] ?? "•"}</span>;
}

function Card({ href, children, download }: { href: string; children: ReactNode; download?: boolean }) {
  return (
    <a href={href} {...(download ? { download: "" } : ext(href))} className="s-card group flex min-h-[88px] items-center gap-4 rounded-[18px] p-3 pr-4">
      {children}
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[.07] text-white transition-transform group-hover:translate-x-0.5"><Arrow className="h-4 w-4" /></span>
    </a>
  );
}

const Text = ({ t, s, price }: { t: string; s?: string; price?: string }) => (
  <span className="min-w-0 flex-1">
    <span className="block text-[17px] font-semibold leading-tight">{t}</span>
    {s && <span className="mt-1 block text-[14.5px] leading-snug text-white/65">{s}</span>}
    {price && <span className="mt-1 block text-[14.5px] font-semibold text-[var(--a)]">{price}</span>}
  </span>
);

export default function Simple({ p }: { p: BioPage }) {
  const name = `${p.first} ${p.last}`;
  const o = p.offer;
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return undefined; } };
  return (
    <div className="t-simple relative min-h-screen overflow-x-clip font-sans text-white" style={{ backgroundImage: "radial-gradient(900px 700px at 0% 0%, color-mix(in srgb, var(--a) 15%, transparent), transparent 70%), radial-gradient(900px 900px at 100% 100%, color-mix(in srgb, var(--a2) 16%, transparent), transparent 70%)", ["--a" as string]: p.colors?.a ?? "#7dd3fc", ["--a2" as string]: p.colors?.b ?? "#7c3aed" }}>

      <main className="relative z-[1] mx-auto max-w-[520px] px-5 pb-10 pt-5 md:grid md:max-w-[1040px] md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:items-start md:gap-12 md:px-8 md:pt-12">
        <section id="top" className="relative md:sticky md:top-12">
          <div className="relative overflow-hidden rounded-[28px] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(255,255,255,.1)]">
            {p.standing
              ? (
                // a cut-out stands on a lit backdrop in their colors, the way the avatar looks do it
                <div className="relative aspect-[4/5] w-full" style={{ background: "radial-gradient(60% 50% at 50% 32%, color-mix(in srgb, var(--a) 38%, transparent), transparent 72%), linear-gradient(170deg, color-mix(in srgb, var(--a2) 55%, #0b0e1a), #070a14 75%)" }}>
                  <div aria-hidden="true" className="absolute inset-0 opacity-[.18] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]" />
                  {/* a soft light behind the head and shoulders sets them off the backdrop */}
                  <div aria-hidden="true" className="absolute left-1/2 top-[4%] h-[46%] w-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,.22),color-mix(in_srgb,var(--a)_25%,transparent)_55%,transparent)]" />
                  <img src={p.standing} alt={name} className="absolute left-1/2 top-[3%] h-[118%] max-w-none -translate-x-[46%] object-contain object-top" />
                </div>
              )
              : p.portrait
              ? <img src={p.portrait} alt={name} className="aspect-[4/5] w-full object-cover object-top" />
              : <div className="grid aspect-[4/5] w-full place-items-center font-display text-[120px] font-black uppercase text-white/25" style={{ background: "linear-gradient(160deg,var(--a2),#0b0e1a 70%)" }}>{(p.first[0] ?? "") + (p.last[0] ?? "")}</div>}
            <div aria-hidden="true" className={`absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(5,7,13,.78)_42%,#05070d_92%)] ${p.standing ? "h-[44%]" : "h-[62%]"}`} />
            <h1 className="absolute inset-x-0 bottom-0 px-5 pb-4 font-display font-black uppercase leading-[0.82] [text-shadow:0_1px_3px_rgba(0,0,0,.35)] [text-wrap:balance]">
              <span className="block" style={{ fontSize: nameFont(p, 17, 54, 88) }}>{p.first}</span>
              <span className="s-name block" style={{ fontSize: nameFont(p, 17, 54, 88) }}>{p.last}</span>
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

        <div className="md:pt-1">
          {o && (
            <section className="mt-10 md:mt-0">
              <a href={o.href} {...ext(o.href)} className="group block rounded-[20px] p-5 text-[#05070d] shadow-[inset_0_1px_0_rgba(255,255,255,.5),0_18px_44px_-18px_var(--a2)]" style={{ background: "linear-gradient(150deg,var(--a),var(--a2))" }}>
                <span className="block text-[13px] font-bold uppercase tracking-[0.12em] opacity-80">{o.kicker}</span>
                <span className="mt-1 flex items-center justify-between gap-3 text-[22px] font-bold leading-tight">{o.title}<Arrow className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></span>
                <span className="mt-1.5 block text-[15px] leading-snug opacity-85">{o.line}</span>
              </a>
            </section>
          )}

          <section className={o ? "mt-10" : "mt-10 md:mt-0"}>
            <h2 className="font-display text-[34px] font-black uppercase leading-none md:text-[40px]">{p.itemsTitle}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {p.items.map((it, i) => (
                <li key={it.id}><Card href={it.href}><Thumb src={it.image} name={it.name} contain={it.fit === "contain"} eager={i < 4} /><Text t={it.name} s={it.line} price={it.price} /></Card></li>
              ))}
            </ul>
          </section>

          {(p.links?.length || p.extra?.length) ? (
            <section className="mt-10">
              <h2 className="font-display text-[34px] font-black uppercase leading-none md:text-[40px]">More from me</h2>
              <ul className="mt-5 flex flex-col gap-3">
                {p.links?.map((l) => (
                  <li key={l.href + l.label}><Card href={l.href}><LinkMark /><Text t={l.label} s={l.note || host(l.href)} /></Card></li>
                ))}
                {p.extra?.map((x) => (
                  <li key={x.href + x.label}><Card href={x.href} download={x.download}><LinkMark /><Text t={x.label} s={x.download ? "Adds my details to your phone" : host(x.href) !== x.label ? host(x.href) : "Visit the site"} /></Card></li>
                ))}
              </ul>
            </section>
          ) : null}

          {p.about && <p className="mt-10 text-[16.5px] leading-relaxed text-white/75 [text-wrap:pretty]">{p.about}</p>}

          <footer className="mt-12 text-center text-white/55 md:text-left">
            {p.disclosure && <p className="mb-4 max-w-[60ch] text-[14px] leading-relaxed max-md:mx-auto">{p.disclosure}</p>}
            <p className="text-[14px]">© {p.kind === "business" ? p.business : `${name} · ${p.business}`}</p>
            <MadeWith className="mt-3 text-white/80" />
          </footer>
        </div>
      </main>
    </div>
  );
}
