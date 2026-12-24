import type { BioPage } from "./types";
import { stephen } from "./people/stephen";
import { shayne } from "./people/shayne";
import { hhs } from "./people/hhs";
import Orbit from "./templates/Orbit";
import Guide from "./templates/Guide";
import Simple from "./templates/Simple";
import Landing from "./landing/Landing";
import Builder from "./build/Builder";
import Stats from "./stats/Stats";
import ChatWidget from "./chat/ChatWidget";
import { STEPHEN_TOPICS, MONKEY, HHS_WHATSAPP } from "./chat/scripts";
import { useLite } from "./shared";

// Every customer is one file in src/people. Their page is /<slug>/ in the look they picked;
// /<slug>/<look>/ shows the same file in another look.
export const PEOPLE: Record<string, BioPage> = { stephen, shayne, hhs };
export const TEMPLATES = { orbit: Orbit, guide: Guide, simple: Simple } as const;
export const ROUTES = ["", "thanks", "build", "stats", ...Object.values(PEOPLE).flatMap((p) => [p.slug, ...Object.keys(TEMPLATES).filter((t) => t !== p.template).map((t) => `${p.slug}/${t}`)])];

type R = { kind: "landing" } | { kind: "thanks" } | { kind: "build" } | { kind: "stats" } | { kind: "page"; p: BioPage; look: keyof typeof TEMPLATES };
export function resolve(route: string): R {
  const [slug, look] = route.split("/").filter(Boolean);
  if (!slug) return { kind: "landing" };
  if (slug === "thanks") return { kind: "thanks" };
  if (slug === "build") return { kind: "build" };
  if (slug === "stats") return { kind: "stats" };
  const p = PEOPLE[slug];
  if (!p) return { kind: "landing" };
  return { kind: "page", p, look: (look && look in TEMPLATES ? look : p.template) as keyof typeof TEMPLATES };
}

// Stephen's page has the monkey helper: his "Ask me about it" button opens it.
function StephenChat() {
  const lite = useLite();
  return <ChatWidget name="Stephen's helper" avatar={MONKEY} page="stephen" lite={lite} whatsapp={HHS_WHATSAPP} topics={STEPHEN_TOPICS}
    greeting="Hi! Ask me about websites, the phone agent, RivRyn or solar, or leave your details and Stephen will reach out." />;
}

function Thanks() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#04060c] px-6 text-center text-white">
      <div><p className="font-display text-[56px] font-black uppercase leading-none text-sky-300">Got it</p>
        <p className="mx-auto mt-3 max-w-[40ch] text-[17px]">We'll text or email you your payment link and your shared folder. Once you pay, we start building your page.</p>
        <a href="/" className="mt-6 inline-block font-semibold text-sky-300">Back to the looks</a></div>
    </main>
  );
}

export default function App({ route }: { route: string }) {
  const r = resolve(route);
  if (r.kind === "landing") return <Landing />;
  if (r.kind === "thanks") return <Thanks />;
  if (r.kind === "build") return <Builder />;
  if (r.kind === "stats") return <Stats />;
  const T = TEMPLATES[r.look];
  if (r.p.slug === "stephen") return <><T p={r.p} /><StephenChat /></>;
  return <T p={r.p} />;
}
