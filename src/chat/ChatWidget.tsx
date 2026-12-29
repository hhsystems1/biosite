import { useEffect, useRef, useState } from "react";

// The little monkey helper: a chat that opens on the page, so visitors can ask questions without leaving.
// Answers come from a short list written for each page (no AI service, nothing to pay for). Anything it
// can't answer, it asks for a name and email or phone and sends it to /api/bio/lead, which passes it to
// RivRyn's CRM. WhatsApp stays as a small fallback at the bottom.
// Any link on the page with href="#chat" opens it too.
export type Topic = { q: string; words: string[]; a: string; link?: { label: string; href: string }; ask?: boolean };
type Msg = { from: "bot" | "me"; text: string; link?: Topic["link"] };

export default function ChatWidget({ name, avatar, greeting, topics, whatsapp, page, lite, accent = "#7dd3fc" }: {
  name: string; avatar: string; greeting: string; topics: Topic[]; whatsapp: string; page: string; lite: boolean; accent?: string;
}) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: greeting }]);
  const [text, setText] = useState("");
  const [asking, setAsking] = useState(false);
  const [contact, setContact] = useState({ name: "", reach: "" });
  const [sent, setSent] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  // Netlify's preview bar sits at the bottom of preview links, so lift the helper above it there.
  // On the live site Netlify shows a "Powered by Netlify" badge in the bottom right corner,
  // so the button sits above that too (Dec 22: the badge was covering it on an iPhone).
  const [lift, setLift] = useState(false);
  useEffect(() => { setLift(/^deploy-preview-.*\.netlify\.app$/.test(location.hostname)); }, []);
  // ?shot=1 hides the helper, for clean screen recordings of a page (used for the landing page phone videos).
  const [hidden, setHidden] = useState(false);
  useEffect(() => { setHidden(new URLSearchParams(location.search).has("shot")); }, []);
  const input = useRef<HTMLInputElement>(null);
  // The button shows once the visitor scrolls a little, so it never covers the first screen's buttons on a phone.
  // So it never sits on top of what someone is reading: it shows when they scroll back up
  // (looking for something) or reach the end of the page, and tucks away while they scroll down.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const f = () => {
      const y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 60;
      if (y <= 240) setScrolled(false);
      else if (end) setScrolled(true);
      else if (y > last + 2) setScrolled(false);
      else if (y < last - 2) setScrolled(true);
      last = y;
    };
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#chat"]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault(); setOpen(true);
      // A button can say what they picked (data-chat="I'd like Standard"), so the chat starts there and the
      // pick goes along with their name when they leave it.
      const pick = a.dataset.chat;
      if (pick) {
        setMsgs((x) => x.some((m) => m.from === "me" && m.text === pick) ? x : [...x, { from: "me", text: pick }, { from: "bot", text: "Great choice. What's your name and the best email or phone to reach you? We'll send you the next steps." }]);
        setAsking(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: lite ? "auto" : "smooth" }); }, [msgs, asking, open, lite]);

  const say = (m: Msg[]) => setMsgs((x) => [...x, ...m]);
  const answer = (t: Topic, asked: string) => {
    say([{ from: "me", text: asked }, { from: "bot", text: t.a, link: t.link }]);
    if (t.ask) setAsking(true);
  };
  const send = () => {
    const q = text.trim();
    if (!q) return;
    setText("");
    const low = q.toLowerCase();
    const hit = topics.find((t) => t.words.some((w) => low.includes(w)));
    if (hit) return answer(hit, q);
    say([{ from: "me", text: q }, { from: "bot", text: "Good question. I'll get a person to answer that. What's your name and the best email or phone to reach you?" }]);
    setAsking(true);
  };
  const leave = async () => {
    const reach = contact.reach.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach);
    const isPhone = reach.replace(/\D/g, "").length >= 7;
    if (!contact.name.trim() || (!isEmail && !isPhone)) return;
    const transcript = msgs.filter((m) => m.from === "me").map((m) => m.text).join(" | ").slice(0, 600);
    try {
      await fetch("/api/bio/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        kind: "chat", page, first: contact.name.trim(), email: isEmail ? reach : "", phone: isPhone && !isEmail ? reach : "",
        message: transcript, page_url: location.href.split("#")[0], company_website: "",
      }) });
    } catch { /* still thank them; WhatsApp is right below */ }
    setSent(true); setAsking(false);
    say([{ from: "bot", text: `Thanks, ${contact.name.trim().split(" ")[0]}. You'll hear back soon.` }]);
  };

  if (hidden) return null;
  return (
    <>
      {!open && scrolled && (
        <button type="button" onClick={() => { setOpen(true); setTimeout(() => input.current?.focus(), 50); }}
          aria-label="Ask me" className={`fixed right-4 z-50 flex items-center ${lift ? "bottom-[72px]" : "bottom-[92px]"} gap-2 rounded-full bg-[#0d1124]/90 p-1.5 sm:pr-4 text-[15px] font-semibold text-white backdrop-blur`} style={{ boxShadow: `0 12px 40px -10px ${accent}b3, inset 0 0 0 1px ${accent}66` }}>
          <img src={avatar} alt="" className="h-11 w-11 rounded-full bg-[#141a33] object-contain" />
          <span className="max-sm:hidden" aria-hidden="true">Ask me</span>
        </button>
      )}
      {open && (
        <div role="dialog" aria-label={`Chat with ${name}`} className={`fixed inset-x-2 z-50 flex max-h-[min(78vh,640px)] ${lift ? "bottom-[64px] sm:bottom-[72px]" : "bottom-2 sm:bottom-4"} flex-col overflow-hidden rounded-[22px] bg-[#0b0e1f] text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,.9),inset_0_0_0_1px_rgba(255,255,255,.12)] sm:inset-x-auto sm:right-4 sm:w-[380px]`}>
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <img src={avatar} alt="" className="h-10 w-10 rounded-full bg-[#141a33] object-contain" />
            <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">{name}</p><p className="text-[12px] text-mist">Answers right here</p></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-10 w-10 place-items-center rounded-full text-mist hover:text-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="flex flex-col gap-2.5">
              {msgs.map((m, i) => (
                <div key={i} className={`max-w-[85%] rounded-[16px] px-3.5 py-2.5 text-[15px] leading-snug ${m.from === "me" ? "self-end text-[#04060c]" : "self-start bg-white/[.07]"}`} style={m.from === "me" ? { background: accent } : undefined}>
                  {m.text}
                  {m.link && <a href={m.link.href} className="mt-2 block font-semibold underline underline-offset-4" style={{ color: accent }}>{m.link.label}</a>}
                </div>
              ))}
              {asking && !sent && (
                <form onSubmit={(e) => { e.preventDefault(); leave(); }} className="mt-1 flex flex-col gap-2 rounded-[16px] bg-white/[.05] p-3">
                  <input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Your name" autoComplete="name" className="min-h-[44px] rounded-[10px] bg-white/[.06] px-3 text-[16px] outline-none ring-1 ring-white/10 focus:ring-sky-300" />
                  <input value={contact.reach} onChange={(e) => setContact({ ...contact, reach: e.target.value })} placeholder="Email or phone" autoComplete="email" className="min-h-[44px] rounded-[10px] bg-white/[.06] px-3 text-[16px] outline-none ring-1 ring-white/10 focus:ring-sky-300" />
                  <button type="submit" className="btn-neon min-h-[44px] rounded-full text-[15px] font-semibold">Send</button>
                </form>
              )}
              <div ref={end} />
            </div>
          </div>
          <div className="border-t border-white/10 px-3 pb-3 pt-2.5">
            {/* While they're leaving their name, the question chips step aside so the conversation has room. */}
            <div className={`flex flex-wrap gap-1.5 pb-2.5 ${asking && !sent ? "hidden" : ""}`}>
              {topics.map((t) => (
                <button key={t.q} type="button" onClick={() => answer(t, t.q)} className="shrink-0 rounded-full px-3 py-2 text-[13px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.2)] hover:shadow-[inset_0_0_0_1px_#7dd3fc]">{t.q}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
              <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question" aria-label="Ask a question" className="min-h-[46px] flex-1 rounded-full bg-white/[.06] px-4 text-[16px] outline-none ring-1 ring-white/10 focus:ring-sky-300" />
              <button type="submit" aria-label="Send" className="btn-neon grid h-[46px] w-[46px] place-items-center rounded-full">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </form>
            <a href={whatsapp} target="_blank" rel="noopener" className="mt-2 block text-center text-[13px] text-mist underline underline-offset-4">Or message on WhatsApp</a>
          </div>
        </div>
      )}
    </>
  );
}
