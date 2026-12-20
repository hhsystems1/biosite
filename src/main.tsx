import { createRoot, hydrateRoot } from "react-dom/client";
import App, { resolve } from "./App";
import { track } from "./track";
import PreviewHost from "./build/PreviewHost";
import "./index.css";
if (window.name === "bio-preview") {
  // inside the builder's phone preview
  createRoot(document.getElementById("root")!).render(<PreviewHost />);
} else {
  const route = location.pathname.replace(/^\//, "").replace(/\/$/, "");
  hydrateRoot(document.getElementById("root")!, <App route={route} />);
  // count visits on customer pages and the landing page (not the builder or the stats page)
  const r = resolve(route);
  if (r.kind === "page") track(r.p.slug);
  else if (r.kind === "landing" && route === "") track("home");
}
