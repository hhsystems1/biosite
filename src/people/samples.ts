import type { BioPage } from "../types";
// Sample pages (Stephen, Dec 27): four made-up people in believable businesses, built at the real
// Signature finish, so the landing shows what a customer gets without using real people who aren't
// paying clients. Each page says it's a sample. Photos, item pictures and the walk-ins are generated
// (see WORKLOG); links that would go to a real account go to "#" instead.
// Signature samples (moving walk-in): Jasmine (Guide) and Lena (Orbit). Standard samples (photo cut
// out, still): Marcus (Simple) and Tasha (Guide).
const SAMPLE = "This is a sample page made by Helping Hands Systems to show what we build. The person and business are made up.";
const M = (slug: string) => `/media/samples/${slug}/`;

const J = M("jasmine");
export const jasmine: BioPage = {
  slug: "sample-jasmine",
  template: "guide",
  first: "Jasmine",
  last: "Ortega",
  tagline: "I help first-time buyers get the keys without the guesswork.",
  business: "Ortega Home Group",
  town: "San Antonio, Texas",
  portrait: J + "portrait.webp",
  standing: J + "standing.webp",
  walk: { src: J + "walk.webp", n: 61, cols: 8, fw: 540, fh: 900, ms: 3200 },
  contact: { kind: "booking", label: "Book a call with Jasmine", detail: "15 minutes, free", href: "#" },
  offer: {
    kicker: "Free guide",
    title: "Your first home, step by step",
    line: "What you can afford, what happens after the offer, and how to skip the mistakes that cost buyers thousands.",
    cta: "Open the free guide",
    href: "#",
    chapters: [
      { title: "What can I afford?", line: "The payment, the down payment and the costs nobody mentions.", href: "#", time: "About 4 minutes" },
      { title: "From offer to keys", line: "Every step after you say yes, in order.", href: "#", time: "About 5 minutes" },
      { title: "Homes for sale now", line: "This week's picks for first-time buyers.", href: "#", time: "About 2 minutes" },
      { title: "Take the 1-minute quiz", line: "Find out if you're ready to buy this year.", href: "#", time: "1 minute" },
    ],
  },
  itemsTitle: "Homes this week",
  items: [
    { id: "h1", name: "3 bed in Alamo Heights", line: "Updated kitchen, big backyard, close to good schools.", price: "$389,000", href: "#", cta: "See the home", image: J + "home-1.webp" },
    { id: "h2", name: "2 bed starter home", line: "New roof, low HOA, 10 minutes to downtown.", price: "$249,900", href: "#", cta: "See the home", image: J + "home-2.webp" },
    { id: "h3", name: "4 bed with a pool", line: "Room for the whole family and the weekend cookouts.", price: "$465,000", href: "#", cta: "See the home", image: J + "home-3.webp" },
    { id: "h4", name: "Townhome near the Pearl", line: "Walk to coffee, shops and the river.", price: "$315,000", href: "#", cta: "See the home", image: J + "home-4.webp" },
  ],
  quiz: {
    q: "Where are you right now?",
    answers: [
      { label: "Just looking", item: "h2" },
      { label: "Ready in the next 6 months", item: "h1" },
      { label: "Need more room", item: "h3" },
      { label: "Want to be close to town", item: "h4" },
    ],
  },
  socials: [
    { platform: "Instagram", handle: "@jasmineortegahomes", url: "#" },
    { platform: "TikTok", handle: "@jasminesellstx", url: "#" },
    { platform: "Facebook", handle: "Ortega Home Group", url: "#" },
  ],
  disclosure: SAMPLE,
  title: "Jasmine Ortega | Ortega Home Group (sample page)",
  description: "A sample avatar page by Helping Hands Systems for a made-up realtor.",
};

const L = M("lena");
export const lena: BioPage = {
  slug: "sample-lena",
  template: "orbit",
  first: "Lena",
  last: "Park",
  tagline: "Natural-looking results, done by a nurse injector who takes her time.",
  business: "Glow Room Med Spa",
  town: "Scottsdale, Arizona",
  portrait: L + "portrait.webp",
  standing: L + "standing.webp",
  walk: { src: L + "walk.webp", n: 61, cols: 8, fw: 540, fh: 900, ms: 3200 },
  contact: { kind: "booking", label: "Book a free consult", detail: "Pick a time that works for you", href: "#" },
  itemsTitle: "Treatments",
  items: [
    { id: "t1", name: "Wrinkle relaxer", line: "Softens forehead lines and crow's feet.", price: "from $12 a unit", href: "#", cta: "Book it", image: L + "t-1.webp", glow: "rgba(244,114,182,.7)" },
    { id: "t2", name: "Lip filler", line: "Subtle shape and fullness that still looks like you.", price: "from $550", href: "#", cta: "Book it", image: L + "t-2.webp", glow: "rgba(251,191,36,.6)" },
    { id: "t3", name: "Deep cleanse facial", line: "A 50-minute facial for clear, bright skin.", price: "$175", href: "#", cta: "Book it", image: L + "t-3.webp", glow: "rgba(56,189,248,.7)" },
    { id: "t4", name: "Laser hair removal", line: "Fewer razors. Packages for every area.", price: "from $99", href: "#", cta: "Book it", image: L + "t-4.webp", glow: "rgba(167,139,250,.75)" },
  ],
  quiz: {
    q: "What would you change first?",
    answers: [
      { label: "Lines on my forehead", item: "t1" },
      { label: "Fuller lips", item: "t2" },
      { label: "Dull or clogged skin", item: "t3" },
      { label: "Done with shaving", item: "t4" },
    ],
  },
  socials: [
    { platform: "Instagram", handle: "@glowroom.lena", url: "#" },
    { platform: "TikTok", handle: "@nurselena.glow", url: "#" },
  ],
  about: "I opened Glow Room so people could get treatments from someone who listens first and never overdoes it.",
  disclosure: SAMPLE,
  title: "Lena Park | Glow Room Med Spa (sample page)",
  description: "A sample avatar page by Helping Hands Systems for a made-up med spa owner.",
};

const B = M("marcus");
export const marcus: BioPage = {
  slug: "sample-marcus",
  template: "simple",
  first: "Marcus",
  last: "Bell",
  tagline: "Clean fades and sharp lineups. Walk in fresh, walk out sharper.",
  business: "Bell's Chair Barbershop",
  town: "Atlanta, Georgia",
  portrait: B + "portrait.webp",
  standing: B + "standing.webp",
  contact: { kind: "booking", label: "Book your cut", detail: "Open Tuesday to Saturday", href: "#" },
  itemsTitle: "Cuts and prices",
  items: [
    { id: "c1", name: "Haircut", line: "Any style, finished with a hot towel.", price: "$35", href: "#", cta: "Book it", image: B + "c-1.webp" },
    { id: "c2", name: "Fade and beard", line: "Skin fade with a beard shape-up.", price: "$45", href: "#", cta: "Book it", image: B + "c-2.webp" },
    { id: "c3", name: "Kids cut", line: "12 and under, patient and quick.", price: "$25", href: "#", cta: "Book it", image: B + "c-3.webp" },
    { id: "c4", name: "Hot towel shave", line: "Straight razor, the old-school way.", price: "$40", href: "#", cta: "Book it", image: B + "c-4.webp" },
  ],
  socials: [
    { platform: "Instagram", handle: "@bellschair", url: "#" },
    { platform: "TikTok", handle: "@marcusbellcuts", url: "#" },
  ],
  disclosure: SAMPLE,
  title: "Marcus Bell | Bell's Chair Barbershop (sample page)",
  description: "A sample avatar page by Helping Hands Systems for a made-up barber.",
};

const T = M("tasha");
export const tasha: BioPage = {
  slug: "sample-tasha",
  template: "guide",
  first: "Tasha",
  last: "Monroe",
  tagline: "Strength coaching for busy moms. 30 minutes, 3 days a week.",
  business: "Monroe Strong",
  town: "Charlotte, North Carolina",
  portrait: T + "portrait.webp",
  standing: T + "standing.webp",
  contact: { kind: "booking", label: "Book a free intro call", detail: "20 minutes on Zoom", href: "#" },
  offer: {
    kicker: "Free plan",
    title: "The 7-day restart",
    line: "Seven short workouts you can do at home, and the simple meals that go with them.",
    cta: "Get the free plan",
    href: "#",
    chapters: [
      { title: "Days 1 to 3", line: "Three 20-minute workouts to get moving again.", href: "#", time: "20 minutes a day" },
      { title: "Days 4 to 7", line: "Add weight, keep it short.", href: "#", time: "30 minutes a day" },
      { title: "The easy meal list", line: "What to eat this week, no counting.", href: "#", time: "About 3 minutes" },
    ],
  },
  itemsTitle: "Ways to train with me",
  items: [
    { id: "p1", name: "Online coaching", line: "Your plan in an app, weekly check-ins with me.", price: "$149 a month", href: "#", cta: "Start coaching", image: T + "p-1.webp" },
    { id: "p2", name: "Small group", line: "Six moms, three mornings a week, in person.", price: "$99 a month", href: "#", cta: "Save my spot", image: T + "p-2.webp" },
    { id: "p3", name: "1-on-1 sessions", line: "Just you and me, at the gym or your home.", price: "$65 a session", href: "#", cta: "Book a session", image: T + "p-3.webp" },
  ],
  socials: [
    { platform: "Instagram", handle: "@tashamonroestrong", url: "#" },
    { platform: "YouTube", handle: "Monroe Strong", url: "#" },
  ],
  disclosure: SAMPLE,
  title: "Tasha Monroe | Monroe Strong (sample page)",
  description: "A sample avatar page by Helping Hands Systems for a made-up fitness coach.",
};

export const SAMPLES = [jasmine, lena, marcus, tasha];
