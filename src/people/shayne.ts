import type { BioPage } from "../types";
// Shayne's details, taken from his Hydrogen Water 101 guide page (h2guide, Dec 18).
// Prices are UltraWater US list prices and Tech4Health CAD prices, as shown on that page.
const CF = "/r/";
const GUIDE = "https://deploy-preview-33--hhsdemos.netlify.app/h2guide/";
export const shayne: BioPage = {
  slug: "shayne",
  template: "guide",
  first: "Shayne",
  last: "McCarthy",
  tagline: "The H2 Water Expert. Filtration first, then hydrogen.",
  business: "H2 Water Expert",
  town: "Maple Ridge, BC",
  portrait: "/.netlify/images?url=" + encodeURIComponent("https://img1.wsimg.com/isteam/ip/7651c147-a340-408a-bd12-b1dcf2b578ce/423105735_928624998694011_3171534386366612349_.jpg") + "&w=480&h=480&fit=cover&fm=webp",
  cutout: "/m/4f5db663-026a-4381-99c9-ffda72022051.webp",
  walk: { src: "/m/3211dca1-bb51-473a-9435-f07095c7dad5.webp", n: 61, cols: 8, fw: 214, fh: 600, ms: 3200 },
  contact: { kind: "instagram", label: "Message Shayne on Instagram", detail: "@h2waterexpert", href: "https://www.instagram.com/h2waterexpert/" },
  extra: [{ label: "h2waterexperts.com", href: "https://h2waterexperts.com" }],
  offer: {
    kicker: "Free guide",
    title: "Hydrogen Water 101",
    line: "What hydrogen water is, what the studies really say, and which machine fits your home. Pick the way you like to learn.",
    cta: "Open the free guide",
    href: GUIDE,
    chapters: [
      { title: "Show me the research", line: "The key studies, in order, in plain words.", href: GUIDE + "?p=research", time: "About 10 minutes" },
      { title: "Show me how it works", line: "Pictures, side-by-side demos and the tier finder.", href: GUIDE + "?p=visual", time: "About 6 minutes" },
      { title: "Just show me the machines", line: "Every system side by side and what fits your home.", href: GUIDE + "?p=ready", time: "About 3 minutes" },
      { title: "Take the 1-minute quiz", line: "Answer a few questions and get a starting point.", href: GUIDE + "?p=quiz", time: "1 minute" },
    ],
  },
  itemsTitle: "The machines",
  items: [
    { id: "uhpremium", name: "UltraHome Premium", line: "Whole-home filtration, so every tap and shower gets filtered water.", price: "$2,500 US", href: GUIDE + "?p=ready", cta: "Compare it", image: CF + "hf_20261217_220218_6bb4ca7c-e61c-492a-b33e-9d793d5a9653.e6637c04c4bd62696761e9ec989340482186fc0b81db9d94b60783b2b4ff9c7b.png" },
    { id: "athena", name: "Athena H2", line: "The entry ionizer. Filtered hydrogen water on the counter.", price: "$2,495 US", href: GUIDE + "?p=ready", cta: "Compare it", image: CF + "hf_20261217_220220_f69b357f-089d-4c6a-876a-82901c0068ac.0165f629b62dead7613f7ae4dbcd481f0541468524cb790359154ca7e8146332.png" },
    { id: "delphi", name: "Delphi H2", line: "Sits under the sink with its own faucet, so the counter stays clear.", price: "from $3,395 US", href: GUIDE + "?p=ready", cta: "Compare it", image: CF + "hf_20261217_220219_a548a17d-0584-493e-9be4-a28d0906a5d0.e8b16be65400df212a470b6dd516a38c815d3c55a988e067737bfe92c0fb0177.png" },
    { id: "ro", name: "PerfectlyPure RO", line: "Filters your drinking water under the sink. It does not add hydrogen on its own.", price: "$699.99 US", href: GUIDE + "?p=ready", cta: "Compare it", image: CF + "hf_20261217_220219_59093ddd-6497-4cee-afdb-d43deb733463.232175b0fbd4f40267e801d454d5ec342505e715f9f90d392b2867d32507c4be.png" },
    { id: "tp900", name: "TechPro-900", line: "Hydrogen for the home: inhalation, drinking water and the bath, through Tech4Health.", price: "$5,495 CAD", href: GUIDE + "?p=t4h-personal", cta: "See the at-home page", image: CF + "hf_20261217_220220_70dc7766-f51e-4a3c-a138-da5698845360.92a5e0ddeffcfbceae276aeb5a91af9b91c106e81b703bede9bc155b6008c3c6.png" },
  ],
  quiz: {
    q: "What do you want first?",
    answers: [
      { label: "Clean water from every tap", item: "uhpremium" },
      { label: "Hydrogen water on my counter", item: "athena" },
      { label: "Keep my counter clear", item: "delphi" },
      { label: "Just filter my drinking water", item: "ro" },
    ],
  },
  socials: [
    { platform: "Instagram", handle: "@h2waterexpert", url: "https://www.instagram.com/h2waterexpert/" },
    { platform: "TikTok", handle: "@h2waterexpert", url: "https://www.tiktok.com/@h2waterexpert" },
    { platform: "Facebook", handle: "h2shayne", url: "https://www.facebook.com/h2shayne" },
    { platform: "X", handle: "@H2WaterExpert", url: "https://www.x.com/H2WaterExpert" },
    { platform: "LinkedIn", handle: "H2 Water Expert", url: "https://www.linkedin.com/company/h2-water-expert/" },
  ],
  disclosure: "Education only, not medical advice. Shayne sells some of these systems through Tech4Health and as a dealer, and is paid when you buy from him.",
  title: "Shayne McCarthy | The H2 Water Expert",
  description: "Shayne McCarthy, the H2 Water Expert in Maple Ridge, BC. A free hydrogen water guide, the machines he offers and how to reach him.",
};
