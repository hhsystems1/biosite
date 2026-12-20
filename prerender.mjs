// Renders the landing page and every customer page to real HTML in site/.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "site");
const { render, ROUTES, SITEMAP, SITE_URL, INDEXABLE } = await import("./dist/server/entry-server.js");
const tpl = readFileSync(join(here, "dist/client/index.html"), "utf8");
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(here, "dist/client"), OUT, { recursive: true });
for (const route of ROUTES) {
  const { html, head } = render(route);
  const dir = join(OUT, route);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), tpl.replace("<!--app-head-->", head).replace("<!--app-html-->", html));
  console.log("prerendered /" + route);
}
// Sitemap of the pages people should find (landing page and each customer's page), and robots.txt.
// Search engines only read these from the site's root, so they matter once the pages move to their own
// address (SITE_URL in src/config.ts). Until then robots.txt keeps search engines out.
const base = (SITE_URL || "https://hhs-linkinbio.netlify.app").replace(/\/$/, "");
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITEMAP.map((r) => `  <url><loc>${base}/${r ? r + "/" : ""}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(OUT, "robots.txt"), INDEXABLE ? `User-agent: *\nAllow: /\nDisallow: /build/\nDisallow: /stats/\nDisallow: /thanks/\nSitemap: ${base}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n");
console.log("wrote sitemap.xml and robots.txt");
