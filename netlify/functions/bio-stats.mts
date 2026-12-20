import { getStore } from "@netlify/blobs";

// Totals for the link-in-bio stats page: GET /api/bio/stats?days=30&page=stephen
// Leave page off for the all-pages view. Reads the blob keys written by bio-track.
const seg = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);

export default async (req: Request) => {
  const url = new URL(req.url);
  const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days")) || 30));
  const page = seg(url.searchParams.get("page"));
  const store = getStore("bio-events");
  const now = Date.now();
  const central = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago" });
  const dayList = Array.from({ length: days }, (_, i) => central.format(new Date(now - (days - 1 - i) * 864e5)));
  const rows: string[][] = [];
  await Promise.all(dayList.map(async (d) => {
    const { blobs } = await store.list({ prefix: page ? `${d}/${page}/` : `${d}/` });
    for (const b of blobs) rows.push(b.key.split("/"));
  }));
  // row: 0 day, 1 page, 2 event, 3 hour, 4 device, 5 source, 6 place, 7 kind, 8 label, 9 new
  const views = rows.filter((r) => r[2] === "view");
  const clicks = rows.filter((r) => r[2] === "click");
  const tally = (list: string[][], pick: (r: string[]) => string, n = 10) => {
    const m: Record<string, number> = {};
    for (const r of list) { const k = pick(r); m[k] = (m[k] || 0) + 1; }
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
  };
  const hours = Array(24).fill(0);
  for (const r of views) hours[Number(r[3]) || 0]++;
  const pages: Record<string, { views: number; visitors: number; taps: number }> = {};
  for (const r of rows) {
    const p = (pages[r[1]] ||= { views: 0, visitors: 0, taps: 0 });
    if (r[2] === "view") { p.views++; if (r[9] === "1") p.visitors++; } else p.taps++;
  }
  const body = {
    days, page: page || null,
    totals: { views: views.length, visitors: views.filter((r) => r[9] === "1").length, taps: clicks.length },
    daily: dayList.map((d) => ({ day: d, views: views.filter((r) => r[0] === d).length, visitors: views.filter((r) => r[0] === d && r[9] === "1").length })),
    pages: Object.entries(pages).map(([slug, v]) => ({ slug, ...v })).sort((a, b) => b.views - a.views),
    links: tally(clicks, (r) => `${r[7]}|${r[8]}`, 15),
    sources: tally(views, (r) => r[5]),
    devices: tally(views, (r) => r[4], 3),
    places: tally(views, (r) => r[6]),
    hours,
  };
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};

export const config = { path: "/api/bio/stats" };
