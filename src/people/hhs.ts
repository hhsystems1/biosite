import type { BioPage } from "../types";
// Helping Hands Systems' own link-in-bio page, built from the HHS intro page (hhs-v3, Dec 18)
// and Stephen's page. Turdy, the HHS mascot, stands in the middle. Socials stay hidden
// until Stephen sends the HHS links, the same as on his page.
const S = "/media/stephen/";
const H = "/media/hhs/";
export const hhs: BioPage = {
  slug: "hhs",
  kind: "business",
  template: "orbit",
  first: "Helping Hands",
  last: "Systems",
  tagline: "Websites, phone agents and follow-up for local businesses.",
  business: "Helping Hands Systems",
  town: "Victoria, Texas",
  portrait: H + "logo.webp",
  cutout: H + "turdy.webp",
  contact: { kind: "whatsapp", label: "Message us on WhatsApp", detail: "+1 361 283 3333", href: "https://wa.me/13612833333" },
  itemsTitle: "What we build",
  items: [
    { id: "web", name: "Websites", line: "Sites that bring in customers, built around how your business really runs.", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/", cta: "See sites we've built", image: S + "victory-work.webp", mark: S + "logo.webp", glow: "rgba(56,189,248,.75)" },
    { id: "phone", name: "Phone agent", line: "Picks up when you can't, books the job and texts you the details.", href: "https://wa.me/13612833333", cta: "Ask us about it", image: S + "front-office.webp", mark: H + "turdy-head.webp", glow: "rgba(45,212,191,.6)" },
    { id: "rivryn", name: "RivRyn", line: "Every customer, lead and follow-up in one place, so nothing slips.", href: "https://core.helpinghandssystems.com", cta: "Open RivRyn", image: S + "rivryn.webp", fit: "contain", mark: S + "rivryn.webp", glow: "rgba(124,58,237,.8)" },
    { id: "bio", name: "Link in bio", line: "A page like this one for the link in your bio, built in a few minutes.", href: "/", cta: "Build yours", image: "/media/posters/stephen-rec.webp", mark: S + "portrait.webp", glow: "rgba(236,72,153,.6)" },
    { id: "solar", name: "Solar", line: "Solar and battery for homes and buildings, with nothing to pay upfront.", href: "https://helpinghandssystems.com/solar", cta: "See the solar site", image: S + "solar.webp", glyph: "sun", glow: "rgba(251,191,36,.7)" },
  ],
  quiz: {
    q: "What would help your business most right now?",
    answers: [
      { label: "More customers finding me online", item: "web" },
      { label: "Someone to answer my calls", item: "phone" },
      { label: "Keeping track of every lead", item: "rivryn" },
      { label: "A better link in my bio", item: "bio" },
      { label: "A lower power bill", item: "solar" },
    ],
  },
  socials: [],
  links: [
    { label: "Stephen Curry", note: "Founder's page", href: "/stephen/" },
    { label: "Sites we've built", note: "Demo sites for local businesses", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" },
    { label: "Helping Hands Systems", note: "web.helpinghandssystems.com", href: "https://web.helpinghandssystems.com" },
  ],
  about: "Helping Hands Systems is a family business run by Stephen Curry and his brother in Victoria, Texas.",
  title: "Helping Hands Systems | Websites, phone agents and RivRyn",
  description: "Helping Hands Systems builds websites, phone agents, follow-up and link-in-bio pages for local businesses, from Victoria, Texas.",
};
