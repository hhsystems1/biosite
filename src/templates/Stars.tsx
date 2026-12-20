import { useEffect, useRef } from "react";
// A light star field on one canvas: three layers that drift at different speeds as you scroll.
// The lite page gets a plain painted star pattern instead (see .stars in index.css).
function rand(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export default function Stars({ lite, tint = ["#ffffff", "#e0f2fe", "#c7d2fe"] }: { lite: boolean; tint?: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (lite) return;
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let W = 0, H = 0, dpr = 1, raf = 0;
    let layers: { s: { x: number; y: number; r: number; a: number; tw: number; c: string }[]; v: number }[] = [];
    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      const r = rand(11), area = (W * H) / 10000;
      const mk = (n: number, a: number, b: number) => Array.from({ length: Math.round(n * area) }, () => ({ x: r() * W, y: r() * H, r: a + r() * (b - a), a: 0.3 + r() * 0.7, tw: r() * 6.3, c: tint[Math.floor(r() * tint.length)] }));
      layers = [{ s: mk(3, 0.3, 0.8), v: 0.04 }, { s: mk(1, 0.6, 1.3), v: 0.12 }, { s: mk(0.22, 1.1, 2), v: 0.26 }];
    };
    const draw = (t: number) => {
      const sy = scrollY;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (const L of layers) for (const s of L.s) {
        const y = (((s.y - sy * L.v) % H) + H) % H;
        ctx.globalAlpha = s.a * (0.65 + 0.35 * Math.sin(t / 900 + s.tw));
        ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    build(); raf = requestAnimationFrame(draw);
    addEventListener("resize", build);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", build); };
  }, [lite]);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-0">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,#151a3d_0%,#070917_55%,#04060c_100%)]" />
      <div className="absolute -left-1/4 top-[20%] h-[60vh] w-[150%] -rotate-[28deg] bg-[radial-gradient(closest-side,rgba(139,92,246,.18),transparent)] blur-2xl" />
      {lite ? <div className="stars absolute inset-0" /> : <canvas ref={ref} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}
