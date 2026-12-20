import { getStore } from "@netlify/blobs";

// Link-in-bio sign-ups: POST /api/bio/lead from the builder's "Pay and publish" step.
// Every sign-up is saved here first (store "bio-signups"), then passed to RivRyn's CRM as a lead when
// RIVRYN_SITE_TOKEN is set (the link-in-bio site's key from RivRyn > Connections > Website), plus a
// form_submitted event for RivRyn's analytics. The key stays on the server.
const RIVRYN = (process.env.RIVRYN_URL || "https://core.helpinghandssystems.com").replace(/\/$/, "");
const str = (v: unknown, max = 120) => String(v ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async (req: Request) => {
  if (req.method !== "POST") return new Response(null, { status: 405 });
  const text = await req.text();
  if (text.length > 4000) return Response.json({ ok: false, error: "too_big" }, { status: 413 });
  let b: Record<string, unknown>;
  try { b = JSON.parse(text); } catch { return Response.json({ ok: false, error: "bad_json" }, { status: 400 }); }
  if (str(b.company_website)) return Response.json({ ok: true }); // honeypot: bots fill hidden fields
  if (b.kind === "chat") return chatLead(b);
  const first = str(b.first, 60), last = str(b.last, 60), email = str(b.email, 160).toLowerCase();
  const username = str(b.username, 30).toLowerCase();
  if (!first || !EMAIL.test(email) || !/^[a-z0-9][a-z0-9._-]{1,29}$/.test(username)) return Response.json({ ok: false, error: "validation" }, { status: 400 });
  const reach = (b.reach && typeof b.reach === "object" ? b.reach : {}) as Record<string, unknown>;
  const reachKind = str(reach.kind, 20), reachValue = str(reach.value, 160);
  const phone = ["whatsapp", "phone"].includes(reachKind) ? reachValue : "";
  const look = b.look === "guide" ? "guide" : "orbit";
  const signup = {
    at: new Date().toISOString(), first, last, email, phone, username, look,
    business: str(b.business), town: str(b.town), reach: { kind: reachKind, value: reachValue }, page_url: str(b.page_url, 300),
  };
  await getStore("bio-signups").setJSON(`${signup.at.slice(0, 10)}/${username}-${Date.now().toString(36)}`, signup);

  let crm = false;
  const token = process.env.RIVRYN_SITE_TOKEN;
  if (token) {
    const h = { "Content-Type": "application/json", "X-Site-Token": token, "X-Lead-Token": token };
    try {
      const r = await fetch(`${RIVRYN}/api/leads`, {
        method: "POST", headers: h, signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          source: "link-in-bio", name: `${first} ${last}`.trim(), email, phone: phone || undefined,
          company: signup.business || undefined, page_url: signup.page_url || undefined,
          message: `Link-in-bio sign-up: wants ${username} in the ${look === "guide" ? "Guide" : "Orbit"} look. Main button: ${reachKind} ${reachValue}.${signup.town ? ` Town: ${signup.town}.` : ""}`,
        }),
      });
      crm = r.ok;
      await fetch(`${RIVRYN}/api/ingest/events`, {
        method: "POST", headers: h, signal: AbortSignal.timeout(4000),
        body: JSON.stringify({ event_type: "form_submitted", path: "/build/", referrer: "", meta: { product: "link-in-bio", form: "signup", look } }),
      }).catch(() => undefined);
    } catch { crm = false; }
  }
  return Response.json({ ok: true, crm });
};

// Someone left their details in the monkey chat (landing page or a customer's page).
async function chatLead(b: Record<string, unknown>) {
  const name = str(b.first, 80), email = str(b.email, 160).toLowerCase(), phone = str(b.phone, 40);
  const page = str(b.page, 32).toLowerCase().replace(/[^a-z0-9._-]/g, "") || "home";
  if (!name || (!EMAIL.test(email) && phone.replace(/\D/g, "").length < 7)) return Response.json({ ok: false, error: "validation" }, { status: 400 });
  const lead = { at: new Date().toISOString(), kind: "chat", page, name, email, phone, asked: str(b.message, 600), page_url: str(b.page_url, 300) };
  await getStore("bio-signups").setJSON(`chat/${lead.at.slice(0, 10)}/${page}-${Date.now().toString(36)}`, lead);
  let crm = false;
  const token = process.env.RIVRYN_SITE_TOKEN;
  if (token) {
    try {
      const r = await fetch(`${RIVRYN}/api/leads`, {
        method: "POST", headers: { "Content-Type": "application/json", "X-Lead-Token": token }, signal: AbortSignal.timeout(6000),
        body: JSON.stringify({ source: "link-in-bio-chat", name, email: EMAIL.test(email) ? email : undefined, phone: phone || undefined, page_url: lead.page_url || undefined,
          message: `Chat on ${page === "home" ? "the link-in-bio landing page" : `${page}'s page`}. Asked: ${lead.asked || "(nothing typed)"}` }),
      });
      crm = r.ok;
    } catch { crm = false; }
  }
  return Response.json({ ok: true, crm });
}

export const config = { path: "/api/bio/lead" };
