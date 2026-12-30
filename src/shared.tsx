import { useEffect, useRef, useState, type ReactNode } from "react";
import type { BioPage, Platform, Walk } from "./types";

// Lite version: slow connections, data saver, low-memory phones and reduced motion get the
// still page (no walk-in, no moving ring, no canvas). A script in the page head decides
// before anything loads; ?lite=1 forces it, ?lite=0 turns it off.
export function useLite() {
  const [lite, set] = useState(false);
  useEffect(() => { set(document.documentElement.classList.contains("lite")); }, []);
  return lite;
}

export function useSize<T extends HTMLElement>(ref: React.RefObject<T>, init = { w: 390, h: 600 }) {
  const [s, set] = useState(init);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const f = () => set({ w: el.clientWidth, h: el.clientHeight });
    f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect();
  }, [ref]);
  return s;
}

// Hero name size: the looks are drawn for names up to eight letters a line (Stephen, McCarthy).
// A longer line (Curry-Hobbs) shrinks to fit on one line instead of wrapping under itself.
export const nameFont = (p: BioPage, vw: number, min: number, max: number) => {
  const len = Math.max(p.first.length, p.last.length);
  const k = len > 8 ? 8 / len : 1;
  return `clamp(${Math.round(min * k)}px, ${(vw * k).toFixed(2)}vw, ${Math.round(max * k)}px)`;
};

// Width-to-height of the person's frames, for the box that holds them.
export const personRatio = (p: BioPage) => (p.walk ? p.walk.fw / p.walk.fh : p.cutout ? 0.36 : 1);

// The person on the stage: their cut-out walking in when they have one, otherwise their photo in a lit circle.
export function Person({ p, lite }: { p: BioPage; lite: boolean }) {
  if (p.walk || p.cutout) return <Walker walk={p.walk} still={p.cutout} alt={`${p.first} ${p.last}`} lite={lite} className="h-full" />;
  return (
    <div className="flex h-full w-full items-end justify-center pb-[4%]">
      <div className="relative aspect-square w-[78%] rounded-full p-[3%] shadow-[0_0_60px_-6px_var(--a)]" style={{ background: "linear-gradient(160deg, var(--a), var(--a2))" }}>
        {p.portrait
          ? <img src={p.portrait} alt={`${p.first} ${p.last}`} className="h-full w-full rounded-full object-cover" />
          : <span className="grid h-full w-full place-items-center rounded-full bg-black/60 font-display text-[64px] font-black uppercase">{(p.first[0] ?? "") + (p.last[0] ?? "")}</span>}
      </div>
    </div>
  );
}

// The person walking in, drawn frame by frame from one cut-out sheet, then holding the last frame.
// If the sheet is slow, they simply appear standing. In the lite page they are a still.
export function Walker({ walk, still, alt, className = "", lite }: { walk?: Walk; still?: string; alt: string; className?: string; lite: boolean }) {
  const c = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"wait" | "walk" | "still">(walk && !lite ? "wait" : "still");
  // Frames are cut differently from person to person. Measure where they stand in the last
  // frame and line their feet up with the bottom of the box, a little bigger if there is room.
  const [fit, setFit] = useState<React.CSSProperties>({});
  useEffect(() => {
    if (!walk || lite) { setMode("still"); return; }
    let raf = 0, start = 0, last = -1, dead = false;
    const im = new Image(); im.decoding = "async";
    const slow = setTimeout(() => { if (!start) { dead = true; setMode("still"); } }, 1800);
    im.onload = () => {
      try {
        const o = document.createElement("canvas"); o.width = walk.fw; o.height = walk.fh;
        const x = o.getContext("2d")!; const f = walk.n - 1;
        x.drawImage(im, (f % walk.cols) * walk.fw, Math.floor(f / walk.cols) * walk.fh, walk.fw, walk.fh, 0, 0, walk.fw, walk.fh);
        const d = x.getImageData(0, 0, walk.fw, walk.fh).data;
        // a row counts when enough of it is solid, so stray specks in the cut-out don't count
        const need = Math.max(4, Math.round(walk.fw * 0.015));
        let top = -1, bot = -1;
        for (let y = 0; y < walk.fh; y++) { let n = 0; for (let i = 0; i < walk.fw; i++) if (d[(y * walk.fw + i) * 4 + 3] > 160) n++; if (n >= need) { if (top < 0) top = y; bot = y; } }
        if (bot > 0) {
          const k = Math.min(1.25, (walk.fh * 0.98) / (bot - top + 1));
          setFit({ transform: `translateY(${((k * (walk.fh - 1 - bot)) / walk.fh) * 100}%) scale(${k})`, transformOrigin: "50% 100%" });
        }
      } catch { /* picture can't be read: leave it as cut */ }
      if (dead) { setMode("walk"); drawFrame(walk.n - 1); return; }
      clearTimeout(slow); start = performance.now(); setMode("walk");
      const tick = (t: number) => {
        const f = Math.min(walk.n - 1, Math.floor(((t - start) / walk.ms) * walk.n));
        if (f !== last) { drawFrame(f); last = f; }
        if (f < walk.n - 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const drawFrame = (f: number) => {
      const cv = c.current; if (!cv) return;
      const ctx = cv.getContext("2d"); if (!ctx) return;
      ctx.clearRect(0, 0, walk.fw, walk.fh);
      ctx.drawImage(im, (f % walk.cols) * walk.fw, Math.floor(f / walk.cols) * walk.fh, walk.fw, walk.fh, 0, 0, walk.fw, walk.fh);
    };
    im.src = walk.src;
    return () => { cancelAnimationFrame(raf); clearTimeout(slow); im.onload = null; };
  }, [walk, lite]);
  return (
    <div className={`relative h-full w-full ${className}`}>
      {walk && mode !== "still" && <canvas ref={c} width={walk.fw} height={walk.fh} role="img" aria-label={alt} className="absolute inset-0 h-full w-full" style={fit} />}
      {mode === "still" && still && <img src={still} alt={alt} className="absolute inset-0 h-full w-full object-contain object-bottom" />}
      {mode === "still" && !still && walk && (
        // no separate still: show the sheet's last frame
        <div role="img" aria-label={alt} className="absolute inset-0" style={{
          backgroundImage: `url(${walk.src})`, backgroundSize: `${walk.cols * 100}% ${Math.ceil(walk.n / walk.cols) * 100}%`,
          backgroundPosition: `${((walk.n - 1) % walk.cols) / (walk.cols - 1) * 100}% ${Math.floor((walk.n - 1) / walk.cols) / (Math.ceil(walk.n / walk.cols) - 1) * 100}%`,
        }} />
      )}
    </div>
  );
}

const G = ({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) => <svg viewBox="0 0 24 24" className={className} aria-hidden="true">{children}</svg>;
const TT_D = "M14.2 3h2.6c.3 2.1 1.6 3.5 3.7 3.7v2.7c-1.4 0-2.6-.4-3.7-1.1v6.2a5.3 5.3 0 1 1-5.3-5.3c.3 0 .6 0 .9.1v2.8a2.6 2.6 0 1 0 1.8 2.4z";
export function PlatformIcon({ p, className }: { p: Platform; className?: string }) {
  switch (p) {
    case "Instagram": return <G className={className}><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.9" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.9" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" /></G>;
    case "TikTok": return <G className={className}><path fill="currentColor" d={TT_D} /></G>;
    case "Facebook": return <G className={className}><path fill="currentColor" d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21z" /></G>;
    case "YouTube": return <G className={className}><path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15V9l5.2 3z" /></G>;
    case "X": return <G className={className}><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" /></G>;
    case "LinkedIn": return <G className={className}><path fill="currentColor" d="M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3zm6 0h2.9v1.7c.4-.8 1.5-1.9 3.3-1.9 3.5 0 4.1 2.3 4.1 5.3V21h-3v-6.2c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9z" /></G>;
  }
}

export const CONTACT_COLOR: Record<BioPage["contact"]["kind"], string> = {
  whatsapp: "linear-gradient(180deg,#3fe07c,#1da851)",
  instagram: "linear-gradient(100deg,#f9ce34,#ee2a7b 45%,#6228d7)",
  booking: "linear-gradient(180deg,#4cc9ff,#1d7bf0)",
  phone: "linear-gradient(180deg,#3fe07c,#1da851)",
  email: "linear-gradient(180deg,#4cc9ff,#1d7bf0)",
  site: "linear-gradient(180deg,#4cc9ff,#1d7bf0)",
};

export const SunMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs><radialGradient id="sun-core" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#fff7d6" /><stop offset=".45" stopColor="#fcd34d" /><stop offset="1" stopColor="#f59e0b" /></radialGradient></defs>
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x="30" y="2" width="4" height="11" rx="2" fill="#fbbf24" transform={`rotate(${i * 30} 32 32)`} />)}
    <circle cx="32" cy="32" r="15" fill="url(#sun-core)" />
  </svg>
);

export const Arrow = ({ className = "h-4 w-4" }: { className?: string }) => (<svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>);

// The small line every customer page carries, so people who like it can find us.
export function MadeWith({ className = "" }: { className?: string }) {
  return <a href="/" className={`inline-flex items-center gap-1.5 text-[13px] opacity-70 hover:opacity-100 ${className}`}>Page by Helping Hands Systems<Arrow className="h-3.5 w-3.5" /></a>;
}

const ext = (href: string) => /^https?:/.test(href) ? { target: "_blank", rel: "noopener" } : {};
export { ext };
