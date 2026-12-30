/** The pages that are worlds, and how to fetch each one's code before it is asked for. */
const worlds: Record<string, () => Promise<unknown>> = {
  "/non-tech-founders": () => import("./worlds/forest"),
  "/enterprises": () => import("./worlds/metropolis"),
  "/startups": () => import("./worlds/spark"),
  "/contact": () => import("./worlds/door"),
  "/scaleups": () => import("./worlds/engine"),
  "/ai-development-company-india": () => import("./worlds/bazaar"),
  "/smb": () => import("./worlds/workshop"),
  "/what-its-like": () => import("./worlds/studio"),
  "/founder-experience": () => import("./worlds/cableway"),
  "/why-codenicely": () => import("./worlds/years"),
  "/": () => import("./worlds/origin"),
  "/case-studies/gimbooks": () => import("./worlds/ledger"),
  "/case-studies/vahak": () => import("./worlds/ghat"),
  "/case-studies/healthpotli": () => import("./worlds/dispensary"),
  "/case-studies/cashpo": () => import("./worlds/files"),
  "/offerings": () => import("./worlds/isles"),
  "/digital-transformation": () => import("./worlds/circuit"),
  "/ai-studio": () => import("./worlds/swarm"),
  "/careers": () => import("./worlds/house"),
  "/clients": () => import("./worlds/viaduct"),
  "/industries": () => import("./worlds/planet"),
  "/industries/metals-distribution": () => import("./worlds/coilhall"),
  "/industries/logistics-trucking": () => import("./worlds/freight"),
  "/industries/property-community-management": () => import("./worlds/river"),
  "/manifesto": () => import("./worlds/blueprint"),
  "/our-products": () => import("./worlds/constellation"),
  "/podcast": () => import("./worlds/podcast"),
  "/founder-circle": () => import("./worlds/circle"),
  "/resources": () => import("./worlds/archive"),
  "/faq": () => import("./worlds/gallery"),
  "/privacy": () => import("./worlds/vault"),
  "/terms": () => import("./worlds/clock"),
  "/global-impact": () => import("./worlds/observatory"),
  "/software-development-company-uk": () => import("./worlds/london"),
  "/software-development-company-dubai": () => import("./worlds/coast"),
  "/ai-development-company-usa": () => import("./worlds/highway"),
  "/case-studies": () => import("./worlds/dive"),
  "/industries/metal-fabrication": () => import("./worlds/fabrication"),
};
const warmed = new Set<string>();

export function warmWorld(path: string) {
  const load = worlds[path];
  if (!load || warmed.has(path)) return;
  // Not for people saving data, or without motion: they are shown stills.
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  warmed.add(path);
  void Promise.all([import("./runtime"), load()]).catch(() => warmed.delete(path));
}
