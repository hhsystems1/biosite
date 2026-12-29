import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Arrow, PlatformIcon, useSize } from "../shared";
import Simple from "../templates/Simple";
import { stephen } from "../people/stephen";
import { linkFor, linkLabel } from "../config";
import { PALETTES, PLATFORMS, REACH, emptyDraft, loadDraft, saveDraft, shrinkImage, toPage, type Draft } from "./draft";

// The self-serve builder: pick a look, fill it in, watch your phone update, then pay and publish.
// Everything saves on this device as you type. Built mobile first: on a phone you flip between
// Edit and Preview; on a wide screen the phone sits beside the form.

const TAKEN = new Set(["stephen", "shayne", "build", "thanks", "app", "media", "m", "r", "admin", "hhs", "brendon"]);
const field = "mt-1.5 w-full rounded-[8px] bg-white/[.06] px-3.5 py-3 text-[16px] text-white placeholder:text-white/35 shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)] outline-none focus:shadow-[inset_0_0_0_1.5px_#38bdf8]";

// The Simple look's picture in the look picker: the real look, drawn small with Stephen's page.
// Drawn only in the browser and can't be clicked into, so the picker button stays one button.
function SimpleThumb() {
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box, { w: 0, h: 0 });
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  // Show the lower part of the photo with the name across it, like the other looks' pictures.
  const k = w / 390;
  return (
    <div ref={box} aria-hidden="true" className="relative aspect-[4/3] w-[40%] shrink-0 overflow-hidden bg-[#05070d] sm:w-full">
      {on && h > 0 && (
        <div className="absolute inset-0 overflow-hidden">
          <div {...{ inert: "" }} className="pointer-events-none w-[390px] origin-top-left" style={{ transform: `translateY(${-150 * k}px) scale(${k})` }}>
            <Simple p={stephen} />
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ n, title, note, children }: { n: number; title: string; note?: string; children: ReactNode }) {
  return (
    <section className="border-t border-white/10 py-7 first:border-t-0">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-[28px] font-black leading-none text-sky-300">{n}</span>
        <h2 className="text-[20px] font-semibold leading-tight">{title}</h2>
      </div>
      {note && <p className="mt-1.5 pl-[30px] text-[14px] leading-snug text-mist [text-wrap:pretty]">{note}</p>}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}
const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) => (
  <label className="block text-[15px] font-semibold">{label}{children}{hint && <span className="mt-1 block text-[13px] font-normal text-mist">{hint}</span>}</label>
);

function Photo({ value, onChange, round, label }: { value: string; onChange: (v: string) => void; round?: boolean; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-4">
      <button type="button" onClick={() => ref.current?.click()} aria-label={label}
        className={`grid h-20 w-20 shrink-0 place-items-center overflow-hidden bg-white/[.06] text-[13px] text-mist shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)] ${round ? "rounded-full" : "rounded-[12px]"}`}>
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : "Add"}
      </button>
      <div className="flex flex-col items-start gap-1">
        <button type="button" onClick={() => ref.current?.click()} className="min-h-[44px] text-[15px] font-semibold text-sky-300">{value ? "Change photo" : label}</button>
        {value && <button type="button" onClick={() => onChange("")} className="text-[14px] text-mist hover:text-white">Remove</button>}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await shrinkImage(f, round ? 640 : 720)); e.target.value = ""; }} />
    </div>
  );
}

// The phone: the real look drawn at real phone width inside a frame, updated as they type.
// "peek" names a line of text on the page (an offer's name, say) to glide to; an empty one goes back to the top.
// "screen" can show only the top part of the phone (the demo does this on small screens).
export function LivePhone({ d, peek, screen = "aspect-[390/780]" }: { d: Draft; peek?: string; screen?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.8);
  const [h, setH] = useState(0);
  const [doc, setDoc] = useState("");
  const ready = useRef(false);
  useEffect(() => {
    const css = [...document.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]')].map((l) => l.outerHTML).join("");
    const js = (document.querySelector('script[type="module"][src]') as HTMLScriptElement | null)?.src ?? "";
    setDoc(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${css}<style>html{scrollbar-width:none}html::-webkit-scrollbar{display:none}</style></head><body><div id="root"></div><script type="module" src="${js}"></script></body></html>`);
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => { setK(el.clientWidth / 390); setH(el.clientHeight); }); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const send = () => frame.current?.contentWindow?.postMessage({ type: "bio", page: toPage(d), look: d.look }, location.origin);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.type === "bio-ready") { ready.current = true; send(); } };
    addEventListener("message", on); return () => removeEventListener("message", on);
  });
  useEffect(() => { if (ready.current) send(); }, [d]);
  useEffect(() => {
    if (peek === undefined) return;
    const t = setTimeout(() => {
      const w = frame.current?.contentWindow; if (!w) return;
      let top = 0;
      if (peek) {
        // The smallest bit of text that holds it, so a long line glides to itself and not to the block around it.
        const el = [...w.document.querySelectorAll("h1,h2,h3,h4,p,span,strong,a")].filter((n) => n.textContent?.includes(peek))
          .sort((a, b) => (a.textContent?.length ?? 0) - (b.textContent?.length ?? 0))[0];
        if (!el) return;
        top = w.scrollY + el.getBoundingClientRect().top - 290;
      }
      w.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }, 450);
    return () => clearTimeout(t);
  }, [peek, d]);
  return (
    <div className="relative mx-auto w-full max-w-[340px] rounded-[44px] bg-[linear-gradient(160deg,#2a2f45,#0c0f1c)] p-[10px] shadow-[0_40px_90px_-30px_rgba(124,58,237,.8),inset_0_0_0_1px_rgba(255,255,255,.14)]">
      <div ref={box} className={`relative ${screen} overflow-hidden rounded-[34px] bg-black`}>
        {/* A status bar strip like a real phone's: the page starts under it, so nothing slides half under the camera. */}
        {doc && <iframe ref={frame} name="bio-preview" title="Your page, live preview" srcDoc={doc} className="absolute left-0 top-[30px] origin-top-left border-0" style={{ width: 390, height: h ? (h - 30) / k : 740, transform: `scale(${k})` }} />}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[30px] bg-black" />
        {/* The page softens out before the screen's rounded bottom corners, so no line is clipped by them. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[38px] bg-[linear-gradient(rgba(0,0,0,0),#000)]" />
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[6px] h-[18px] w-[76px] -translate-x-1/2 rounded-full bg-[#111] shadow-[inset_0_0_0_1px_rgba(255,255,255,.06)]" />
      </div>
    </div>
  );
}

export default function Builder() {
  const [d, setD] = useState<Draft>(emptyDraft());
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [publish, setPublish] = useState(false);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("look");
    const got = loadDraft();
    const look = q === "guide" || q === "orbit" || q === "simple" ? q : undefined;
    setD(got ? { ...got, ...(look ? { look } : {}) } : emptyDraft(look ?? "orbit"));
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) setSaved(saveDraft(d)); }, [d, loaded]);
  const up = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const uname = d.username;
  const nameErr = uname && (!/^[a-z0-9][a-z0-9._-]{1,29}$/.test(uname) ? "Use 2 to 30 letters, numbers, dots, dashes or underscores." : TAKEN.has(uname) ? "That name is taken. Try another." : "");
  const reach = REACH.find((r) => r.kind === d.reach.kind)!;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim());
  const canPublish = !!(d.first.trim() && uname && !nameErr && d.reach.value.trim() && emailOk);
  const [sending, setSending] = useState(false);
  // Pay and publish: the sign-up goes to /api/bio/lead, which saves it and passes it to RivRyn's CRM.
  // Checkout itself isn't switched on yet, so nothing is charged.
  const startPublish = async () => {
    setSending(true);
    try {
      await fetch("/api/bio/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        first: d.first, last: d.last, email: d.email, business: d.business, town: d.town, username: uname, look: d.look,
        reach: d.reach, page_url: location.origin + linkFor(uname), company_website: "",
      }) });
    } catch { /* the page stays saved on this device either way */ }
    setSending(false);
    setPublish(true);
  };
  const page = useMemo(() => toPage(d), [d]);

  return (
    <div className="t-orbit min-h-screen bg-[radial-gradient(120%_60%_at_50%_0%,#151a3d_0%,#070917_55%,#04060c_100%)] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070917]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="/" className="flex items-center gap-2"><img src="/media/stephen/logo.webp" alt="" width={28} height={28} className="h-7 w-7" /><span className="text-[14px] font-semibold">Build your page</span></a>
          <span className="text-[12px] text-mist">{saved ? "Saved on this device" : "Couldn't save: photo too big"}</span>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 px-4 pb-2.5 lg:hidden" role="tablist">
          {(["edit", "preview"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); scrollTo({ top: 0 }); }}
              className={`min-h-[40px] flex-1 rounded-[6px] text-[15px] font-semibold ${tab === t ? "bg-sky-400 text-[#04060c]" : "bg-white/[.06] text-white"}`}>{t === "edit" ? "Edit" : "Preview"}</button>
          ))}
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-24 lg:grid-cols-[1fr_380px] lg:gap-12">
        <main className={`${tab === "edit" ? "block" : "hidden"} lg:block`}>
          <Section n={1} title="Pick a look" note="You can switch any time. Everything you type stays.">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {([["orbit", "Orbit", "You in the middle, what you do circling you", "/media/posters/stephen-3.webp"], ["guide", "Guide", "Your free guide first, then what you sell", "/media/posters/shayne.webp"], ["simple", "Simple", "Your photo, then clean cards for your links", ""]] as const).map(([id, name, line, img]) => (
                <button key={id} type="button" aria-pressed={d.look === id} onClick={() => up({ look: id, offerOn: id === "guide" ? true : d.offerOn })}
                  className={`flex items-center overflow-hidden rounded-[12px] text-left transition-shadow sm:block ${d.look === id ? "shadow-[0_0_0_2px_#38bdf8,0_14px_40px_-16px_rgba(56,189,248,.8)]" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)]"}`}>
                  {img ? <img src={img} alt="" className="aspect-[4/3] w-[40%] shrink-0 object-cover object-top sm:w-full" /> : <SimpleThumb />}
                  <span className="block px-3 py-2 sm:pb-3"><span className="block font-display text-[26px] font-black uppercase leading-none">{name}</span><span className="mt-1 block text-[13px] leading-snug text-mist">{line}</span></span>
                </button>
              ))}
            </div>
          </Section>

          <Section n={2} title="You">
            <Photo value={d.photo} onChange={(photo) => up({ photo })} round label="Add your photo" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name"><input className={field} value={d.first} onChange={(e) => up({ first: e.target.value })} autoComplete="given-name" /></Field>
              <Field label="Last name"><input className={field} value={d.last} onChange={(e) => up({ last: e.target.value })} autoComplete="family-name" /></Field>
            </div>
            <Field label="One line about you" hint="Who you are and what you do, like a bio."><textarea rows={2} className={field} value={d.tagline} onChange={(e) => up({ tagline: e.target.value })} placeholder="Nail tech in Provo. Gel-X, art and fills." /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Business"><input className={field} value={d.business} onChange={(e) => up({ business: e.target.value })} /></Field>
              <Field label="Town"><input className={field} value={d.town} onChange={(e) => up({ town: e.target.value })} /></Field>
            </div>
          </Section>

          <Section n={3} title="Your main button" note="The one way you want people to reach you. It's the big button on your page.">
            <Field label="People reach me by">
              <select className={field} value={d.reach.kind} onChange={(e) => up({ reach: { kind: e.target.value as Draft["reach"]["kind"], value: d.reach.value } })}>
                {REACH.map((r) => <option key={r.kind} value={r.kind} className="bg-[#0b0f1f]">{r.label}</option>)}
              </select>
            </Field>
            <Field label={reach.label}><input className={field} value={d.reach.value} onChange={(e) => up({ reach: { ...d.reach, value: e.target.value } })} placeholder={reach.hint} inputMode={d.reach.kind === "whatsapp" || d.reach.kind === "phone" ? "tel" : d.reach.kind === "email" ? "email" : "url"} /></Field>
          </Section>

          <Section n={4} title="What you offer" note="Services, products or anything people come to you for. Up to 6.">
            {d.items.map((it, i) => (
              <div key={it.id} className="rounded-[12px] bg-white/[.03] p-3.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,.1)]">
                <div className="flex items-center justify-between"><span className="text-[13px] font-semibold text-mist">#{i + 1}</span>
                  {d.items.length > 1 && <button type="button" onClick={() => up({ items: d.items.filter((x) => x.id !== it.id) })} className="min-h-[36px] text-[14px] text-mist hover:text-white">Remove</button>}</div>
                <div className="mt-2 flex flex-col gap-3">
                  <Photo value={it.image} onChange={(image) => up({ items: d.items.map((x) => (x.id === it.id ? { ...x, image } : x)) })} label="Add a picture" />
                  {(["name", "line", "price", "link"] as const).map((f) => (
                    <Field key={f} label={{ name: "Name", line: "One line on what it is", price: "Price (optional)", link: "Link (optional)" }[f]}>
                      <input className={field} value={it[f]} onChange={(e) => up({ items: d.items.map((x) => (x.id === it.id ? { ...x, [f]: e.target.value } : x)) })} inputMode={f === "link" ? "url" : undefined} />
                    </Field>
                  ))}
                </div>
              </div>
            ))}
            {d.items.length < 6 && <button type="button" onClick={() => up({ items: [...d.items, { id: `i${Date.now()}`, name: "", line: "", price: "", link: "", image: "" }] })} className="min-h-[48px] rounded-[8px] text-[15px] font-semibold text-sky-300 shadow-[inset_0_0_0_1px_rgba(56,189,248,.5)]">Add another</button>}
          </Section>

          <Section n={5} title="Something free" note="A guide, checklist or discount that's worth someone's email. Optional.">
            <label className="flex min-h-[44px] items-center gap-3 text-[15px] font-semibold"><input type="checkbox" checked={d.offerOn} onChange={(e) => up({ offerOn: e.target.checked })} className="h-5 w-5 accent-sky-400" />Show a free offer on my page</label>
            {d.offerOn && (
              <>
                <Field label="What it's called"><input className={field} value={d.offer.title} onChange={(e) => up({ offer: { ...d.offer, title: e.target.value } })} placeholder="My free aftercare guide" /></Field>
                <Field label="What they get"><input className={field} value={d.offer.line} onChange={(e) => up({ offer: { ...d.offer, line: e.target.value } })} /></Field>
                <Field label="Link to it"><input className={field} value={d.offer.link} onChange={(e) => up({ offer: { ...d.offer, link: e.target.value } })} inputMode="url" /></Field>
              </>
            )}
          </Section>

          <Section n={6} title="Your socials" note="Only the ones you fill in show on your page.">
            {PLATFORMS.map((pl) => (
              <label key={pl} className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/[.06]"><PlatformIcon p={pl} className="h-5 w-5" /></span>
                <input className={`${field} !mt-0`} aria-label={`${pl} handle`} value={d.socials[pl] ?? ""} onChange={(e) => up({ socials: { ...d.socials, [pl]: e.target.value } })} placeholder={`${pl} @handle`} />
              </label>
            ))}
          </Section>

          <Section n={7} title="Your colors">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {PALETTES.map((c) => {
                const on = d.colors.a === c.a && d.colors.b === c.b;
                return (
                  <button key={c.name} type="button" aria-pressed={on} onClick={() => up({ colors: { a: c.a, b: c.b } })} className={`flex flex-col items-center gap-1.5 rounded-[10px] p-2 ${on ? "bg-white/10 shadow-[inset_0_0_0_1.5px_#38bdf8]" : ""}`}>
                    <span className="h-9 w-9 rounded-full" style={{ background: `linear-gradient(160deg, ${c.a}, ${c.b})` }} /><span className="text-[12px] text-mist">{c.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Main color"><input type="color" className="mt-1.5 h-12 w-full cursor-pointer rounded-[8px] bg-transparent" value={d.colors.a} onChange={(e) => up({ colors: { ...d.colors, a: e.target.value } })} /></Field>
              <Field label="Second color"><input type="color" className="mt-1.5 h-12 w-full cursor-pointer rounded-[8px] bg-transparent" value={d.colors.b} onChange={(e) => up({ colors: { ...d.colors, b: e.target.value } })} /></Field>
            </div>
          </Section>

          <Section n={8} title="Your link" note="The short link people tap in your bio.">
            <Field label="Username" hint={nameErr || `Your page: ${linkLabel(uname)}`}>
              <input className={field} value={uname} onChange={(e) => up({ username: e.target.value.toLowerCase().replace(/\s+/g, "") })} placeholder="yourname" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
            </Field>
          </Section>

          <Section n={9} title="Pay and publish">
            <Field label="Your email" hint={d.email && !emailOk ? "Check the email address." : "We send your page link and receipt here."}>
              <input className={field} type="email" inputMode="email" autoComplete="email" value={d.email} onChange={(e) => up({ email: e.target.value })} placeholder="you@example.com" />
            </Field>
            {!canPublish && <p className="text-[14px] text-mist">Add your first name, your main button, a username and your email to publish.</p>}
            <button type="button" disabled={!canPublish || sending} onClick={startPublish} className="l-btn l-btn-primary !min-h-[56px] w-full !text-[17px] disabled:opacity-40">{sending ? "One moment…" : "Pay and publish"}</button>
            {publish && (
              <div className="glass rounded-[16px] p-5">
                <p className="text-[17px] font-semibold">Checkout comes next.</p>
                <p className="mt-2 text-[15px] leading-relaxed text-mist">Once you pay, your page goes live at <b className="text-white">{linkLabel(uname)}</b>. Payments aren't switched on in this preview yet, so nothing was charged. We have your details, and your page is saved on this device.</p>
              </div>
            )}
          </Section>
        </main>

        <aside className={`${tab === "preview" ? "block" : "hidden"} pt-6 lg:block`}>
          <div className="lg:sticky lg:top-24">
            <LivePhone d={d} />
            <p className="mt-3 text-center text-[13px] text-mist">{page.first} {page.last} · {d.look === "guide" ? "Guide" : d.look === "simple" ? "Simple" : "Orbit"} look · {linkFor(uname || "yourname")}</p>
            <button type="button" onClick={() => { setTab("edit"); scrollTo({ top: 0 }); }} className="mx-auto mt-3 flex min-h-[48px] items-center gap-2 font-semibold text-sky-300 lg:hidden">Keep editing <Arrow /></button>
          </div>
        </aside>
      </div>
    </div>
  );
}
