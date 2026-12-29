import type { Topic } from "./ChatWidget";

// What the monkey helper can answer. Keep answers short and true; anything else goes to a person.
export const MONKEY = "/m/12576c8d-1a1a-461b-b966-f9d645ca25f5.webp";
// Turdy is Brendon's helper avatar, the way the monkey is Stephen's.
export const TURDY = "/media/hhs/turdy-head.webp";
export const HHS_WHATSAPP = "https://wa.me/13612833333";

// On the link-in-bio landing page: questions about the product.
export const LANDING_TOPICS: Topic[] = [
  { q: "What is it?", words: ["what is", "what's this", "what do i get", "what am i buying"], a: "A one-page site for the link in your bio: your photo, how people reach you, your free offer, what you sell and your socials, on one short link." },
  { q: "Get mine built", words: ["build", "built", "make me", "make mine", "get mine", "sign up", "buy", "order"], a: "Happy to. What's your name and the best email or phone to reach you? We'll send you the next steps.", ask: true },
  { q: "How does it work?", words: ["how does", "how do i", "work", "set up", "setup", "start"], a: "Pick a look and send us your photos and links. We build your page, check it on real phones and send you a preview before it goes live. We talk it through with you before anything is charged." },
  { q: "What does it cost?", words: ["cost", "price", "how much", "pay", "monthly", "$"], a: "Standard is $497 setup + $29 a month: one of the three looks with your photo, links, offers and words written for you. Signature is $1,497 setup + $49 a month: a moving cut-out of you that walks onto your page, plus a chat helper. Either one can add a voice agent that talks in your own voice: $497 setup, plus talk time billed by the minute. Want us to build yours? What's your name and the best email or phone?", ask: true },
  { q: "Show me examples", words: ["example", "see one", "show me", "sample"], a: "Scroll to Real pages, real people on this page: Stephen's and Shayne's pages, each in two looks.", link: { label: "Go to the examples", href: "#examples" } },
  { q: "Can I change it later?", words: ["change", "edit", "update", "later"], a: "Yes. Tell us what to change and we update it, even the look." },
  { q: "Do I see stats?", words: ["stats", "analytics", "views", "visitors", "track"], a: "Yes. You see views, new visitors, what people tapped and where they came from, like Instagram or TikTok." },
  { q: "Talk to a person", words: ["person", "human", "someone", "call me", "talk"], a: "Sure. What's your name and the best email or phone to reach you?", ask: true },
];

// On Stephen's page: questions about what he does.
export const STEPHEN_TOPICS: Topic[] = [
  { q: "Websites", words: ["website", "site", "web"], a: "Sites that bring in customers, built around how your business really runs.", link: { label: "See sites we've built", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" } },
  { q: "Phone agent", words: ["phone", "agent", "calls", "answer"], a: "It picks up when you can't, books the job and texts you the details. Want Stephen to show you how it would work for you?", ask: true },
  { q: "RivRyn", words: ["rivryn", "crm", "leads", "follow"], a: "Every customer, lead and follow-up in one place, so nothing slips.", link: { label: "Open RivRyn", href: "https://core.helpinghandssystems.com" } },
  { q: "Solar", words: ["solar", "battery", "power", "bill"], a: "Solar and battery for homes and buildings, with nothing to pay upfront.", link: { label: "See the solar site", href: "https://helpinghandssystems.com/solar" } },
  { q: "Talk to Stephen", words: ["stephen", "person", "human", "talk", "call me", "price", "cost"], a: "Sure. What's your name and the best email or phone to reach you?", ask: true },
];

// On Brendon's page: the same questions as Stephen's, answered by Turdy, his helper.
export const BRENDON_TOPICS: Topic[] = [
  { q: "Websites", words: ["website", "site", "web"], a: "Sites that bring in customers, built around how your business really runs.", link: { label: "See sites we've built", href: "https://deploy-preview-39--hhsdemos.netlify.app/work/" } },
  { q: "Phone agent", words: ["phone", "agent", "calls", "answer"], a: "It picks up when you can't, books the job and texts you the details. Want Brendon to show you how it would work for you?", ask: true },
  { q: "RivRyn", words: ["rivryn", "crm", "leads", "follow"], a: "Every customer, lead and follow-up in one place, so nothing slips. Brendon is building it.", link: { label: "Open RivRyn", href: "https://core.helpinghandssystems.com" } },
  { q: "Avatar pages", words: ["avatar", "bio", "link"], a: "A page like this one for the link in your bio, with you in the middle and a helper like me.", link: { label: "Build yours", href: "/" } },
  { q: "Talk to Brendon", words: ["brendon", "person", "human", "talk", "call me", "price", "cost"], a: "Sure. What's your name and the best email or phone to reach you?", ask: true },
];
