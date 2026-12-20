// Page analytics for link-in-bio pages. Sends a view, then one event per tap on a link or button.
// No cookies and no personal data: "new visitor" is a date kept in this browser's own storage,
// and nothing at all is sent when Do Not Track or Global Privacy Control is on.
const off = () => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === "1" || (window as Window & { doNotTrack?: string }).doNotTrack === "1" || n.globalPrivacyControl === true;
};

function send(body: Record<string, unknown>) {
  const s = JSON.stringify(body);
  try { if (navigator.sendBeacon?.("/api/bio/track", s)) return; } catch { /* fall through */ }
  fetch("/api/bio/track", { method: "POST", body: s, keepalive: true }).catch(() => {});
}

function device() {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) return "tablet";
  return /Mobi|iPhone|Android/i.test(ua) || matchMedia("(pointer: coarse) and (max-width: 767px)").matches ? "phone" : "desktop";
}

const HOSTS: [RegExp, string][] = [
  [/instagram\.com$/, "instagram"], [/tiktok\.com$/, "tiktok"], [/facebook\.com$|fb\.me$/, "facebook"], [/youtube\.com$|youtu\.be$/, "youtube"],
  [/^t\.co$|twitter\.com$|x\.com$/, "x"], [/linkedin\.com$|lnkd\.in$/, "linkedin"], [/google\./, "google"], [/bing\.com$/, "bing"],
  [/snapchat\.com$/, "snapchat"], [/pinterest\./, "pinterest"], [/threads\.net$/, "threads"],
];
// Where the visit came from: a ?utm_source= tag first, then the app it was opened in, then the referring site.
function source() {
  const q = new URLSearchParams(location.search);
  const tag = q.get("utm_source") || q.get("ref") || q.get("src");
  if (tag) return tag;
  const ua = navigator.userAgent;
  if (/Instagram/i.test(ua)) return "instagram";
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "facebook";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "tiktok";
  if (/LinkedInApp/i.test(ua)) return "linkedin";
  if (/Snapchat/i.test(ua)) return "snapchat";
  if (!document.referrer) return "direct";
  let h = "";
  try { h = new URL(document.referrer).hostname.replace(/^(www|m|l|lm|mobile)\./, ""); } catch { return "direct"; }
  if (h === location.hostname) return "this-site";
  return HOSTS.find(([re]) => re.test(h))?.[1] || h;
}

// What kind of link was tapped, read from where it goes.
function kind(href: string) {
  if (/wa\.me|whatsapp/i.test(href)) return "whatsapp";
  if (href.startsWith("tel:")) return "call";
  if (href.startsWith("sms:")) return "text";
  if (href.startsWith("mailto:")) return "email";
  if (/\.vcf($|\?)/i.test(href)) return "contact";
  for (const [re, name] of HOSTS) { try { if (re.test(new URL(href, location.href).hostname.replace(/^www\./, ""))) return name; } catch { /* skip */ } }
  if (/calendly|booking|book|square\.site|acuity|vagaro|setmore/i.test(href)) return "booking";
  try { return new URL(href, location.href).hostname === location.hostname ? "page" : "site"; } catch { return "site"; }
}

let started = "";
export function track(page: string) {
  if (started === page || typeof window === "undefined" || off()) return;
  started = page;
  const day = new Date().toISOString().slice(0, 10);
  let n = false;
  try { const k = `hhs-bio-seen-${page}`; n = localStorage.getItem(k) !== day; localStorage.setItem(k, day); } catch { n = false; }
  const base = { p: page, d: device(), s: source() };
  send({ ...base, e: "view", n });
  document.addEventListener("click", (ev) => {
    const a = (ev.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href || href.startsWith("#")) return;
    const label = (a.dataset.track || a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 48);
    send({ ...base, e: "click", k: kind(href), l: label || kind(href) });
  }, { capture: true });
}
