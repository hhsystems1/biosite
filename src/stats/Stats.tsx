import { useEffect, useMemo, useState } from "react";
import { PEOPLE } from "../App";

// Stats for link-in-bio pages: /stats/ shows every page (for HHS), /stats/?page=stephen shows one owner's page.
// Data comes from /api/bio/stats (netlify/functions/bio-stats.mts). Counts only, no personal data.
type Data = {
  days: number; page: string | null;
  totals: { views: number; visitors: number; taps: number };
  daily: { day: string; views: number; visitors: number }[];
  pages: { slug: string; views: number; visitors: number; taps: number }[];
  links: [string, number][]; sources: [string, number][]; devices: [string, number][]; places: [string, number][];
  hours: number[];
};

const nameOf = (slug: string) => (slug === "home" ? "Landing page" : PEOPLE[slug] ? `${PEOPLE[slug].first} ${PEOPLE[slug].last}` : slug);
const words = (s: string) => { const t = s.replace(/-/g, " ").trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; };
const SOURCE: Record<string, string> = { direct: "Typed in or a saved link", "this-site": "From another page here", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", youtube: "YouTube", x: "X", linkedin: "LinkedIn", google: "Google", bing: "Bing", snapchat: "Snapchat", pinterest: "Pinterest", threads: "Threads" };
const place = (s: string) => { const [c, r] = s.split("-"); if (!c || c === "none" || c === "xx") return "Unknown"; return r && r !== "none" ? `${c.toUpperCase()} · ${r.toUpperCase()}` : c.toUpperCase(); };
const link = (s: string) => { const [k, l] = s.split("|"); return { name: words(l === "none" ? k : l), kind: words(k) }; };
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const short = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const n = (x: number) => x.toLocaleString("en-US");
const many = (x: number, one: string, more: string) => `${n(x)} ${x === 1 ? one : more}`;

function Bars({ rows }: { rows: { label: string; sub?: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="mt-4 text-[15px] text-mist">Nothing yet.</p>;
  return (
    <ul className="mt-5 flex flex-col gap-4">
      {rows.map((r) => (
        <li key={r.label + (r.sub || "")}>
          <div className="flex items-baseline justify-between gap-3 text-[15.5px]">
            <span className="min-w-0 truncate text-white">{r.label}{r.sub && <span className="ml-2 text-[13px] text-mist">{r.sub}</span>}</span>
            <span className="shrink-0 font-semibold tabular-nums text-white">{n(r.value)}</span>
          </div>
          <div className="mt-1.5 h-[6px] rounded-full bg-white/[.06]"><div className="h-full rounded-full bg-sky-300" style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, line, children }: { title: string; line?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-white/10 py-9">
      <h2 className="text-[24px] font-semibold tracking-tight">{title}</h2>
      <span aria-hidden="true" className="mt-3 block h-[3px] w-10 rounded-full bg-gradient-to-r from-sky-300 to-violet-500" />
      {line && <p className="mt-3 max-w-[52ch] text-[15px] text-mist">{line}</p>}
      {children}
    </section>
  );
}

// Views per day: one hue, thin bars rounded at the top, hover or tap shows the day.
function Daily({ daily }: { daily: Data["daily"] }) {
  const [hi, setHi] = useState<number | null>(null);
  const max = Math.max(1, ...daily.map((d) => d.views));
  const W = 600, H = 150, gap = 2, bw = W / daily.length;
  const show = hi ?? daily.length - 1;
  const d = daily[show];
  return (
    <div className="mt-5">
      <p className="h-6 text-[14px] text-mist" aria-live="polite">{d && <><span className="text-white">{short(d.day)}</span> · {many(d.views, "view", "views")} · {many(d.visitors, "new visitor", "new visitors")}</>}</p>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-2 w-full" role="img" aria-label="Views by day" onMouseLeave={() => setHi(null)}>
        <line x1="0" x2={W} y1={H} y2={H} stroke="rgba(255,255,255,.15)" />
        {daily.map((x, i) => {
          const h = (x.views / max) * (H - 6);
          const w = Math.max(1, bw - gap);
          return (
            <g key={x.day} onMouseEnter={() => setHi(i)} onClick={() => setHi(i)}>
              <rect x={i * bw} y={0} width={bw} height={H} fill="transparent" />
              {h > 0 && <path d={`M${i * bw},${H} v${-(h - Math.min(4, h))} q0,-${Math.min(4, h)} ${Math.min(4, w / 2)},-${Math.min(4, h)} h${w - 2 * Math.min(4, w / 2)} q${Math.min(4, w / 2)},0 ${Math.min(4, w / 2)},${Math.min(4, h)} v${h - Math.min(4, h)} z`} fill={i === show ? "#7dd3fc" : "rgba(125,211,252,.55)"} />}
              <title>{`${short(x.day)}: ${x.views} views, ${x.visitors} new visitors`}</title>
            </g>
          );
        })}
        <text x="0" y={H + 15} fill="#a9b6cf" fontSize="12">{daily[0] && short(daily[0].day)}</text>
        <text x={W} y={H + 15} fill="#a9b6cf" fontSize="12" textAnchor="end">Today</text>
      </svg>
    </div>
  );
}

export default function Stats() {
  const [page, setPage] = useState("");
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Data | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => { setPage(new URLSearchParams(location.search).get("page") || ""); }, []);
  useEffect(() => {
    setState("loading");
    fetch(`/api/bio/stats?days=${days}${page ? `&page=${encodeURIComponent(page)}` : ""}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: Data) => { setData(d); setState("ok"); })
      .catch(() => setState("error"));
  }, [page, days]);

  const pick = (slug: string) => {
    setPage(slug);
    const u = new URL(location.href);
    if (slug) u.searchParams.set("page", slug); else u.searchParams.delete("page");
    history.replaceState(null, "", u);
  };
  const choices = useMemo(() => ["", "home", ...Object.keys(PEOPLE), ...(data?.pages.map((p) => p.slug) || [])].filter((v, i, a) => a.indexOf(v) === i), [data]);
  const t = data?.totals;

  return (
    <div className="min-h-screen bg-[#070917] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070917]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-3 px-5 py-3">
          <a href="/" className="flex items-center gap-2.5"><img src="/media/stephen/logo.webp" alt="" width={28} height={28} className="h-7 w-7" /><span className="text-[15px] font-semibold">Page stats</span></a>
          <a href="/build/" className="text-[14px] font-medium text-sky-300">Builder</a>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-5 pb-20 pt-9">
        <h1 className="text-[clamp(34px,8vw,52px)] font-semibold leading-[1.05] tracking-tight">{page ? nameOf(page) : "All pages"}</h1>
        <span aria-hidden="true" className="mt-4 block h-[3px] w-14 rounded-full bg-gradient-to-r from-sky-300 to-violet-500" />
        <ul className="mt-5 flex flex-col gap-2 text-[15px] text-mist">
          {["The visit counter uses no cookies and keeps no personal data", "Visitors who ask not to be tracked aren't counted", "Places are country and state only"].map((x) => (
            <li key={x} className="flex items-center gap-2.5"><span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-sky-300/15 text-sky-300"><svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>{x}</li>
          ))}
        </ul>

        {/* filters, one row: which page and how far back */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-[13px] font-medium text-mist">Page
            <select value={page} onChange={(e) => pick(e.target.value)} className="mt-1.5 block min-h-[48px] w-full rounded-[10px] bg-white/[.06] px-3 text-[16px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]">
              {choices.map((s) => <option key={s || "all"} value={s} className="bg-[#0b0e1f]">{s ? nameOf(s) : "All pages"}</option>)}
            </select>
          </label>
          <div className="flex gap-1.5" role="group" aria-label="How far back">
            {[7, 30, 90].map((d) => (
              <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}
                className={`min-h-[48px] flex-1 rounded-full px-4 text-[15px] font-semibold sm:flex-none ${days === d ? "bg-sky-300 text-[#04060c]" : "text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)]"}`}>{d} days</button>
            ))}
          </div>
        </div>

        {state === "error" && <p className="mt-10 text-[16px] text-mist">The stats couldn't load just now. Try again in a minute.</p>}
        {state !== "error" && (
          <div className={state === "loading" ? "opacity-50 transition-opacity" : "transition-opacity"}>
            <dl className="mt-10 grid grid-cols-2 gap-y-7 sm:grid-cols-4">
              {[["Views", t?.views], ["New visitors", t?.visitors], ["Taps", t?.taps], ["Tap rate", t && t.views ? `${Math.round((t.taps / t.views) * 100)}%` : "–"]].map(([k, v]) => (
                <div key={k as string} className="border-l border-white/10 pl-4">
                  <dt className="text-[13px] text-mist">{k}</dt>
                  <dd className="mt-1 text-[34px] font-semibold tabular-nums leading-none">{typeof v === "number" ? n(v) : v ?? "–"}</dd>
                </div>
              ))}
            </dl>
            {data && !t?.views && !t?.taps && <p className="mt-8 text-[15px] text-mist">No visits counted yet{page ? " for this page" : ""}. Visits show here a few seconds after someone opens a page.</p>}

            {data && <Section title="Views by day" line="New visitors means the first visit that day from that phone or computer."><Daily daily={data.daily} /></Section>}

            {data && !page && (
              <Section title="Pages" line="Tap a page to see its own stats.">
                <ul className="mt-5 flex flex-col">
                  {data.pages.length ? data.pages.map((p) => (
                    <li key={p.slug}><button type="button" onClick={() => pick(p.slug)} className="flex w-full items-center justify-between gap-3 border-b border-white/[.07] py-3.5 text-left">
                      <span className="text-[16px] font-medium">{nameOf(p.slug)}</span>
                      <span className="text-[14px] tabular-nums text-mist">{many(p.views, "view", "views")} · {n(p.visitors)} new · {many(p.taps, "tap", "taps")}</span>
                    </button></li>
                  )) : <li className="text-[15px] text-mist">Nothing yet.</li>}
                </ul>
              </Section>
            )}

            {data && <Section title="Taps by link" line="Every button and link people tapped."><Bars rows={data.links.map(([k, v]) => ({ label: link(k).name, sub: link(k).kind, value: v }))} /></Section>}
            {data && <Section title="Where they came from"><Bars rows={data.sources.map(([k, v]) => ({ label: SOURCE[k] || k, value: v }))} /></Section>}
            {data && <Section title="Devices"><Bars rows={data.devices.map(([k, v]) => ({ label: words(k), value: v }))} /></Section>}
            {data && <Section title="Where they are"><Bars rows={data.places.map(([k, v]) => ({ label: place(k), value: v }))} /></Section>}
            {data && (
              <Section title="Time of day" line="Central time.">
                <Bars rows={data.hours.map((v, h) => ({ label: hourLabel(h), value: v })).filter((r) => r.value).sort((a, b) => b.value - a.value).slice(0, 6)} />
              </Section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
