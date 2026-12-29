import type { BioPage } from "../types";
import { portrait, standing, walk } from "./brendon-media";
// Brendon's page: almost the same as Stephen's Orbit page, in green instead of blue/violet.
// Brendon himself stands in the middle, like Stephen; Turdy is only his helper avatar,
// the way the monkey is Stephen's (the chat helper and the Phone agent mark).
// His picture (uploaded Dec 27), phone removed, waving and walking up like Stephen's:
// the walk-in sheet plays once and holds the last frame; standing is that last frame. The offer chapters are Shayne's Guide piece,
// so /brendon/guide/ dives through them. No personal phone or email is shown.
const S = "/media/stephen/";
const H = "/media/hhs/";
export const brendon: BioPage = {
  slug: "brendon",
  template: "orbit",
  first: "Brendon",
  last: "Curry-Hobbs",
  tagline: "I'm the software engineer behind Helping Hands Systems. I build websites, phone agents and follow-up for local businesses.",
  business: "Helping Hands Systems",
  town: "Colorado",
  portrait,
  cutout: standing,
  standing,
  walk: { src: walk, n: 61, cols: 8, fw: 540, fh: 900, ms: 3800 },
  contact: { kind: "instagram", label: "Message me on Instagram", detail: "@brendonch17", href: "https://www.instagram.com/brendonch17/" },
  extra: [{ label: "Helping Hands Systems", href: "https://web.helpinghandssystems.com" }],
  offer: {
    kicker: "Start here",
    title: "See what I'm building",
    line: "Websites, the phone agent, RivRyn and avatar pages. Pick the piece you want to see.",
    cta: "Open RivRyn",
    href: "https://core.helpinghandssystems.com",
    chapters: [
      { title: "Websites", line: "Sites that bring in customers, built around how your business really runs.", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" },
      { title: "Phone agent", line: "Picks up when you can't, books the job and texts you the details.", href: "https://web.helpinghandssystems.com" },
      { title: "RivRyn", line: "Every customer, lead and follow-up in one place, so nothing slips.", href: "https://core.helpinghandssystems.com" },
      { title: "Avatar pages", line: "A page like this one for the link in your bio, with you in the middle.", href: "/" },
    ],
  },
  itemsTitle: "What I build",
  items: [
    { id: "web", name: "Websites", line: "Sites that bring in customers, built around how your business really runs.", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/", cta: "See sites we've built", image: S + "victory-work.webp", mark: S + "victory-work.webp", glow: "rgba(74,222,128,.75)" },
    { id: "phone", name: "Phone agent", line: "Picks up when you can't, books the job and texts you the details.", href: "#chat", cta: "Ask Turdy about it", image: S + "front-office.webp", mark: H + "turdy-head.webp", glow: "rgba(74,222,128,.65)" },
    { id: "rivryn", name: "RivRyn", line: "Every customer, lead and follow-up in one place, so nothing slips. I'm building it, with Sidekick in your pocket.", href: "https://core.helpinghandssystems.com", cta: "Open RivRyn", image: S + "rivryn.webp", fit: "contain", mark: S + "rivryn.webp", glow: "rgba(34,197,94,.8)" },
    { id: "bio", name: "Avatar pages", line: "A page like this one for the link in your bio. Stephen's, Shayne's and mine are the first three.", href: "/", cta: "Build yours", image: "/media/posters/stephen-rec.webp", mark: H + "logo.webp", glow: "rgba(163,230,53,.6)" },
  ],
  quiz: {
    q: "What would help your business most right now?",
    answers: [
      { label: "More customers finding me online", item: "web" },
      { label: "Someone to answer my calls", item: "phone" },
      { label: "Keeping track of every lead", item: "rivryn" },
      { label: "A better link in my bio", item: "bio" },
    ],
  },
  socials: [
    { platform: "Instagram", handle: "@brendonch17", url: "https://www.instagram.com/brendonch17/" },
    { platform: "X", handle: "@FIASH___", url: "https://www.x.com/FIASH___" },
  ],
  links: [
    { label: "Sites we've built", note: "Demo sites for local businesses", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" },
    { label: "Helping Hands Systems", note: "web.helpinghandssystems.com", href: "https://web.helpinghandssystems.com" },
    { label: "Stephen Curry", note: "Founder's page", href: "/stephen/" },
  ],
  about: "I'm Brendon, based in Colorado, and I'm the software engineer behind Helping Hands Systems. I build RivRyn and the tools around it. Turdy is my helper here, so ask him anything.",
  colors: { a: "#4ade80", b: "#15803d" },
  title: "Brendon Curry-Hobbs | Helping Hands Systems",
  description: "Brendon Curry-Hobbs is the software engineer behind Helping Hands Systems, based in Colorado. He builds websites, phone agents, RivRyn and avatar pages for local businesses.",
};
