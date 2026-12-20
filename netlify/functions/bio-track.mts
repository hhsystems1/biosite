import { getStore } from "@netlify/blobs";

// Link-in-bio page analytics. Counts only: no cookies, no IP, no personal data is stored.
// Each event is one blob whose key holds everything we count:
//   <day, Central>/<page>/<event>/<hour, Central>/<device>/<source>/<country-region>/<link kind>/<link label>/<new visitor 0|1>/<id>
// The browser sends nothing when Do Not Track or Global Privacy Control is on (see apps/src/track.ts).
const seg = (v: unknown, max = 40) =>
  String(v ?? "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max) || "none";
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|uptime/i;
const hourCentral = () => Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "numeric", hourCycle: "h23" }).format(new Date())) % 24;

// RivRyn: when RIVRYN_SITE_TOKEN is set (the link-in-bio site's key from RivRyn > Connections > Website),
// each event is also sent to RivRyn's analytics, so it shows in RivRyn under CRM > Analytics.
// The key stays on the server; visitors' browsers never see it.
const RIVRYN = (process.env.RIVRYN_URL || "https://core.helpinghandssystems.com").replace(/\/$/, "");
function toRivryn(body: Record<string, unknown>) {
  const token = process.env.RIVRYN_SITE_TOKEN;
  if (!token) return Promise.resolve();
  return fetch(`${RIVRYN}/api/ingest/events`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Site-Token": token }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(4000),
  }).then(() => undefined, () => undefined);
}

type Geo = { country?: { code?: string }; subdivision?: { code?: string } };

export default async (req: Request, context: { geo?: Geo; waitUntil?: (p: Promise<unknown>) => void }) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  if (BOT.test(req.headers.get("user-agent") || "") || req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") return new Response(null, { status: 204 });
  const text = await req.text();
  if (text.length > 1500) return new Response(null, { status: 413 });
  let e: Record<string, unknown>;
  try { e = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  const ev = e.e === "click" ? "click" : e.e === "view" ? "view" : "";
  if (!ev) return new Response(null, { status: 400 });
  const device = ["phone", "tablet", "desktop"].includes(String(e.d)) ? String(e.d) : "desktop";
  const geo = context.geo;
  const place = [seg(geo?.country?.code, 2), seg(geo?.subdivision?.code, 6)].join("-");
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" }).format(new Date()); // Central date, YYYY-MM-DD
  const key = [
    day, seg(e.p, 32), ev, String(hourCentral()).padStart(2, "0"), device, seg(e.s, 32), place,
    ev === "click" ? seg(e.k, 16) : "none", ev === "click" ? seg(e.l, 48) : "none", e.n ? "1" : "0",
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  ].join("/");
  await getStore("bio-events").set(key, "1");
  const page = seg(e.p, 32);
  const sent = toRivryn({
    event_type: ev === "view" ? "page_view" : "cta_click",
    path: page === "home" ? "/" : `/${page}/`,
    referrer: seg(e.s, 32),
    meta: { product: "link-in-bio", page, device, source: seg(e.s, 32), place, new_visitor: !!e.n, ...(ev === "click" ? { link_kind: seg(e.k, 16), link: seg(e.l, 48) } : {}) },
  });
  if (context.waitUntil) context.waitUntil(sent); else await sent;
  return new Response(null, { status: 204 });
};

export const config = { path: "/api/bio/track" };
