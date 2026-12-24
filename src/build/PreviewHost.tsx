import { useEffect, useState } from "react";
import type { BioPage } from "../types";
import Orbit from "../templates/Orbit";
import Guide from "../templates/Guide";
import Simple from "../templates/Simple";

// Runs inside the builder's phone. The builder sends the page each time something changes,
// and this draws it with the real look at real phone width.
export default function PreviewHost() {
  const [s, set] = useState<{ page: BioPage; look: "orbit" | "guide" | "simple" } | null>(null);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source === parent && e.data?.type === "bio") set({ page: e.data.page, look: e.data.look }); };
    addEventListener("message", on);
    parent.postMessage({ type: "bio-ready" }, location.origin === "null" ? "*" : location.origin);
    return () => removeEventListener("message", on);
  }, []);
  if (!s) return <div style={{ minHeight: "100vh", background: "#04060c" }} />;
  const T = s.look === "guide" ? Guide : s.look === "simple" ? Simple : Orbit;
  return <T p={s.page} />;
}
