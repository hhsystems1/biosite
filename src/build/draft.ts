import type { BioPage, Contact, Item, Platform } from "../types";

// What the builder saves. It is plain data on purpose: a later AI step can fill in the same
// fields from someone's socials, and publishing turns it into a BioPage file like src/people/*.ts.
export type Draft = {
  look: "orbit" | "guide" | "simple";
  username: string;
  first: string;
  last: string;
  tagline: string;
  business: string;
  town: string;
  photo: string; // a small picture, made in the browser
  reach: { kind: Contact["kind"]; value: string };
  items: { id: string; name: string; line: string; price: string; link: string; image: string }[];
  offerOn: boolean;
  offer: { title: string; line: string; link: string };
  socials: Partial<Record<Platform, string>>;
  colors: { a: string; b: string };
  email: string; // where we send their page and receipt; goes to the HHS CRM (RivRyn) at publish
};

export const PALETTES: { name: string; a: string; b: string }[] = [
  { name: "Neon blue", a: "#7dd3fc", b: "#7c3aed" },
  { name: "Ocean", a: "#6fd3ff", b: "#2aa6dd" },
  { name: "Mint", a: "#6ee7b7", b: "#0d9488" },
  { name: "Sunset", a: "#fdba74", b: "#e11d48" },
  { name: "Gold", a: "#fde68a", b: "#d97706" },
  { name: "Rose", a: "#f9a8d4", b: "#a21caf" },
];

export const PLATFORMS: Platform[] = ["Instagram", "TikTok", "Facebook", "YouTube", "X", "LinkedIn"];

export const REACH: { kind: Contact["kind"]; label: string; hint: string }[] = [
  { kind: "whatsapp", label: "WhatsApp", hint: "Your number with country code, like 1 361 555 0123" },
  { kind: "phone", label: "Text or call", hint: "Your phone number" },
  { kind: "instagram", label: "Instagram messages", hint: "Your Instagram handle" },
  { kind: "booking", label: "A booking link", hint: "The link to your booking page" },
  { kind: "email", label: "Email", hint: "Your email address" },
  { kind: "site", label: "My website", hint: "Your website address" },
];

export const emptyDraft = (look: Draft["look"] = "orbit"): Draft => ({
  look, username: "", first: "", last: "", tagline: "", business: "", town: "", photo: "",
  reach: { kind: "whatsapp", value: "" },
  items: [{ id: "i1", name: "", line: "", price: "", link: "", image: "" }],
  offerOn: look === "guide", offer: { title: "", line: "", link: "" },
  socials: {}, colors: look === "guide" ? { ...PALETTES[1] } : { ...PALETTES[0] }, email: "",
});

const clean = (h: string) => h.trim().replace(/^@/, "");
const url = (u: string) => (!u.trim() ? "" : /^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim()}`);
export const socialUrl = (p: Platform, h: string) => {
  const x = clean(h);
  if (/^https?:\/\//i.test(x)) return x;
  return { Instagram: `https://www.instagram.com/${x}/`, TikTok: `https://www.tiktok.com/@${x}`, Facebook: `https://www.facebook.com/${x}`, YouTube: `https://www.youtube.com/@${x}`, X: `https://x.com/${x}`, LinkedIn: `https://www.linkedin.com/in/${x}` }[p];
};

function contact(d: Draft): Contact {
  const v = d.reach.value.trim();
  const r = REACH.find((x) => x.kind === d.reach.kind)!;
  const digits = v.replace(/\D/g, "");
  const href = !v ? "#" : {
    whatsapp: `https://wa.me/${digits}`, phone: `tel:+${digits}`, instagram: socialUrl("Instagram", v),
    booking: url(v), email: `mailto:${v}`, site: url(v),
  }[d.reach.kind];
  const label = { whatsapp: "Message me on WhatsApp", phone: "Text or call me", instagram: "Message me on Instagram", booking: "Book with me", email: "Email me", site: "Visit my website" }[d.reach.kind];
  return { kind: d.reach.kind, label, detail: v || r.hint, href };
}

// Turns the saved draft into the same file every look reads. Empty fields get a stand-in,
// so the preview never looks broken while someone is still typing.
export function toPage(d: Draft): BioPage {
  const first = d.first.trim() || "Your", last = d.last.trim() || "Name";
  const items: Item[] = d.items.filter((i) => i.name.trim() || i.line.trim() || i.image).map((i) => ({
    id: i.id, name: i.name.trim() || "Something you offer", line: i.line.trim() || "One line on what it is.", price: i.price.trim() || undefined,
    href: url(i.link) || "#", cta: i.link.trim() ? "Take a look" : "Ask me", image: i.image || undefined,
  }));
  if (!items.length) items.push({ id: "x", name: "What you offer", line: "Add the things you sell or do, and they show here.", href: "#", cta: "Ask me" });
  return {
    slug: d.username || "yourname", template: d.look, first, last,
    tagline: d.tagline.trim() || "One line about who you are and what you do.",
    business: d.business.trim() || "Your business", town: d.town.trim() || "Your town",
    portrait: d.photo, contact: contact(d),
    offer: d.offerOn ? { kicker: "Free", title: d.offer.title.trim() || "Your free guide", line: d.offer.line.trim() || "What people get, in a sentence.", cta: "Get it free", href: url(d.offer.link) || "#" } : undefined,
    itemsTitle: "What I offer", items,
    socials: (Object.entries(d.socials) as [Platform, string][]).filter(([, h]) => h && h.trim()).map(([platform, h]) => ({ platform, handle: h.startsWith("http") ? platform : "@" + clean(h), url: socialUrl(platform, h) })),
    colors: d.colors, title: `${first} ${last}`, description: d.tagline,
  };
}

const KEY = "hhs-bio-draft-v1";
export const loadDraft = (): Draft | null => { try { const s = localStorage.getItem(KEY); return s ? { ...emptyDraft(), ...JSON.parse(s) } : null; } catch { return null; } };
export const saveDraft = (d: Draft) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };

// A picture from the phone or computer, made small in the browser so it saves on the device.
export function shrinkImage(file: File, max = 640): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d")!.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/webp", 0.82));
      };
      im.src = String(r.result);
    };
    r.readAsDataURL(file);
  });
}
