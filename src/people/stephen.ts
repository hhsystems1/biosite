import type { BioPage } from "../types";
// Stephen's details, taken from his own intro page (hhs-v3, Dec 18). Social accounts stay
// hidden until he sends the links, the same as on his page.
const M = "/media/stephen/";
export const stephen: BioPage = {
  slug: "stephen",
  template: "orbit",
  first: "Stephen",
  last: "Curry",
  tagline: "I build websites, phone agents and follow-up for local businesses.",
  business: "Helping Hands Systems",
  town: "Victoria, Texas",
  portrait: M + "portrait.webp",
  // his avatar standing, cut out: the last frame of the walk-in as its own small file (Simple look)
  standing: "/m/97b51893-a5cf-4a57-a939-3784de021b6c.webp",
  // the last frame of his walk-in, cut out (same frames as his own page)
  walk: { src: "/m/2fd84ec6-ce2c-4233-be7b-d3400e0103df.webp", n: 61, cols: 8, fw: 540, fh: 900, ms: 3200 },
  contact: { kind: "whatsapp", label: "Message me on WhatsApp", detail: "+1 361 283 3333", href: "https://wa.me/13612833333" },
  extra: [{ label: "Save my contact", href: M + "stephen-curry.vcf", download: true }],
  itemsTitle: "What I build",
  items: [
    { id: "web", name: "Websites", line: "Sites that bring in customers, built around how your business really runs.", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/", cta: "See sites we've built", image: M + "victory-work.webp", mark: M + "logo.webp", glow: "rgba(56,189,248,.75)" },
    { id: "phone", name: "Phone agent", line: "Picks up when you can't, books the job and texts you the details.", href: "#chat", cta: "Ask me about it", image: M + "front-office.webp", mark: "/m/12576c8d-1a1a-461b-b966-f9d645ca25f5.webp", glow: "rgba(251,191,36,.6)" },
    { id: "rivryn", name: "RivRyn", line: "Every customer, lead and follow-up in one place, so nothing slips.", href: "https://core.helpinghandssystems.com", cta: "Open RivRyn", image: M + "rivryn.webp", fit: "contain", mark: M + "rivryn.webp", glow: "rgba(124,58,237,.8)" },
    { id: "solar", name: "Solar", line: "Solar and battery for homes and buildings, with nothing to pay upfront.", href: "https://helpinghandssystems.com/solar", cta: "See the solar site", image: M + "solar.webp", glyph: "sun", glow: "rgba(251,191,36,.7)" },
  ],
  quiz: {
    q: "What would help your business most right now?",
    answers: [
      { label: "More customers finding me online", item: "web" },
      { label: "Someone to answer my calls", item: "phone" },
      { label: "Keeping track of every lead", item: "rivryn" },
      { label: "A lower power bill", item: "solar" },
    ],
  },
  socials: [],
  links: [
    { label: "Sites we've built", note: "Demo sites for local businesses", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" },
    { label: "Helping Hands Systems", note: "web.helpinghandssystems.com", href: "https://web.helpinghandssystems.com" },
  ],
  about: "I started Helping Hands Systems with my brother in Victoria, Texas. Right now I'm building websites for local businesses.",
  title: "Stephen Curry | Helping Hands Systems",
  description: "Stephen Curry builds websites, phone agents and follow-up for local businesses in Victoria, Texas.",
};
