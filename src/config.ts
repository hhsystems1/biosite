// The one place the page address is set. Pages are Linktree-style paths: <address>/<username>.
// The short domain isn't picked yet, so for now pages live on the demos site under /.
// When it's picked, change LINK_DOMAIN (for example "hhs.link") and every place that shows the address follows.
export const LINK_DOMAIN: string | null = null;
export const linkFor = (username: string) => (LINK_DOMAIN ? `${LINK_DOMAIN}/${username}` : `/${username}`);
export const linkLabel = (username: string) => (LINK_DOMAIN ? `${LINK_DOMAIN}/${username || "yourname"}` : `yourlink/${username || "yourname"}`);

// Search and tracking settings. Each one is a single value; leave it null until it's known.
// SITE_URL: the live address of the link-in-bio site (for example "https://hhs.link"). Used for
// canonical links, the sitemap and social previews. Null keeps the demos preview address.
export const SITE_URL: string | null = null;
// INDEXABLE: let Google list these pages. Off while they live on the demos preview.
export const INDEXABLE = false;
// GOOGLE_VERIFY: the content="..." code from Google Search Console's "HTML tag" check.
export const GOOGLE_VERIFY: string | null = null;
// CLARITY_ID: the Microsoft Clarity project ID (Settings > Overview in Clarity). Null turns Clarity off.
export const CLARITY_ID: string | null = null;
