// The one shape every customer page is filled from. A template only reads this,
// so the same person can be shown in any template by changing one word.
export type Platform = "Instagram" | "TikTok" | "Facebook" | "YouTube" | "X" | "LinkedIn";
export type Social = { platform: Platform; handle: string; url: string };
export type Contact = {
  kind: "whatsapp" | "instagram" | "booking" | "phone" | "email" | "site";
  label: string; // what the button says
  detail: string; // the number or handle shown under it
  href: string;
};
export type Item = {
  id: string;
  name: string;
  line: string; // one line: what it is
  price?: string; // a price, or leave out for "ask me"
  href: string;
  cta: string;
  image?: string; // a photo or render of it
  fit?: "contain"; // show the whole picture (logos), not cropped
  mark?: string; // a small logo or cut-out that rides the ring
  glyph?: "sun"; // a drawn mark when there is no file
  glow?: string;
};
export type Chapter = { title: string; line: string; href: string; time?: string };
export type Offer = { kicker: string; title: string; line: string; cta: string; href: string; chapters?: Chapter[] };
export type Quiz = { q: string; answers: { label: string; item: string }[] };
export type Walk = { src: string; n: number; cols: number; fw: number; fh: number; ms: number };

export type BioPage = {
  slug: string;
  kind?: "person" | "business"; // a business page is described as an organization to search engines
  template: "orbit" | "guide" | "simple";
  first: string;
  last: string;
  tagline: string; // who, what, where, in one line
  business: string;
  town: string;
  portrait: string; // square photo
  cutout?: string; // standing, background removed
  standing?: string; // a still of them standing, cut out, for looks that show a still (Simple)
  walk?: Walk; // optional walk-in frames, cut out
  contact: Contact;
  extra?: { label: string; href: string; download?: boolean }[];
  offer?: Offer;
  items: Item[];
  itemsTitle: string;
  quiz?: Quiz;
  socials: Social[];
  links?: { label: string; note: string; href: string }[];
  about?: string;
  colors?: { a: string; b: string }; // their accent colors; each look has its own if left out
  disclosure?: string;
  title: string; // browser tab and search title
  description: string;
};
