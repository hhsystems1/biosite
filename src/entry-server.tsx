import { renderToString } from "react-dom/server";
import App, { ROUTES, PEOPLE, resolve } from "./App";
import { SITE_URL, INDEXABLE, GOOGLE_VERIFY, CLARITY_ID } from "./config";
export { ROUTES, SITE_URL, INDEXABLE };
// The pages people should find in search: the landing page and each customer's own page (not the builder,
// stats, thanks or the same page shown in another look).
export const SITEMAP = ["", ...Object.values(PEOPLE).map((p) => p.slug)];
const BASE = SITE_URL ? SITE_URL.replace(/\/$/, "") : "";
const abs = (path: string) => (BASE ? BASE + path : path);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export function render(route: string) {
  const r = resolve(route);
  let title = "Link in bio pages | Helping Hands Systems";
  let desc = "One page for the link in your bio: your face, how people reach you, your free offer, what you sell and your socials, at your own address. Built by Helping Hands Systems.";
  let ld: object = { "@context": "https://schema.org", "@type": "Service", name: "Link in bio page", provider: { "@type": "Organization", name: "Helping Hands Systems", address: { "@type": "PostalAddress", addressLocality: "Victoria", addressRegion: "TX", addressCountry: "US" } } };
  let image = "/media/stephen/portrait.webp";
  let theme = "#04060c";
  if (r.kind === "page") {
    title = r.p.title; desc = r.p.description; image = r.p.portrait;
    theme = r.look === "guide" ? "#06223a" : r.look === "simple" ? "#05070d" : "#04060c";
    ld = r.p.kind === "business"
      ? { "@context": "https://schema.org", "@type": "Organization", name: r.p.business, description: r.p.tagline, address: { "@type": "PostalAddress", addressLocality: "Victoria", addressRegion: "TX", addressCountry: "US" }, sameAs: r.p.socials.map((s) => s.url) }
      : { "@context": "https://schema.org", "@type": "Person", name: `${r.p.first} ${r.p.last}`, description: r.p.tagline, worksFor: { "@type": "Organization", name: r.p.business }, homeLocation: r.p.town, sameAs: r.p.socials.map((s) => s.url) };
  }
  if (r.kind === "thanks") title = "Thanks | Helping Hands Systems";
  if (r.kind === "stats") { title = "Page stats | Helping Hands Systems"; desc = "Views, visitors and taps for link-in-bio pages."; }
  if (r.kind === "build") { title = "Build your page | Helping Hands Systems"; desc = "Pick a look, fill in your details and watch your link-in-bio page update as you type."; }
  // Canonical address: the alternate look of a page points at the page itself.
  const path = r.kind === "page" ? `/${r.p.slug}/` : r.kind === "landing" ? "/" : `/${route}/`;
  const listed = INDEXABLE && (r.kind === "landing" || (r.kind === "page" && r.look === r.p.template));
  if (r.kind === "page") Object.assign(ld, { url: abs(path), image: abs(r.p.portrait) });
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="${listed ? "index, follow" : "noindex"}">`,
    BASE ? `<link rel="canonical" href="${esc(abs(path))}">` : "",
    GOOGLE_VERIFY ? `<meta name="google-site-verification" content="${esc(GOOGLE_VERIFY)}">` : "",
    `<meta name="theme-color" content="${theme}">`,
    `<meta property="og:type" content="${r.kind === "page" ? "profile" : "website"}">`,
    `<meta property="og:site_name" content="Helping Hands Systems">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:image" content="${esc(abs(image))}">`,
    BASE ? `<meta property="og:url" content="${esc(abs(path))}">` : "",
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    // Microsoft Clarity, on the landing page, the builder and every customer page. Skipped when the
    // visitor's browser asks not to be tracked, and off until CLARITY_ID is set in src/config.ts.
    CLARITY_ID && r.kind !== "stats" && r.kind !== "thanks"
      ? `<script>if(!(navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.globalPrivacyControl)){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});clarity("set","page",${JSON.stringify(r.kind === "page" ? r.p.slug : r.kind)});}</script>`
      : "",
  ];
  const head = tags.filter(Boolean).join("");
  return { html: renderToString(<App route={route} />), head };
}
