/**
 * Where the words are, for the picture to know. Nothing is laid over the scene:
 * right behind a line of text, and only there, the finish (finish.ts) keeps bright
 * things from getting as bright as pale letters, or dark things as dark as dark
 * ones. Everything behind the words stays in plain sight.
 */
export type Block = {
  /** What it moves with: a set of words standing in the scene, a hold, or a section. */
  host: HTMLElement;
  /** In the host's own pixels. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Pale letters need the picture held down, dark ones need it held up. */
  pale: boolean;
  /** Small print needs all of it, large lettering less. */
  need: number;
};

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** Taken from the section, not the line: lettering cast in a gradient has no colour of its own. */
const isPale = (e: Element) => {
  const c = (getComputedStyle(e).color.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((v) => channel(Number(v) / 255));
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722 > 0.2;
};

/** Every piece of text that stands straight on the picture, gathered into columns. `data-plain`: painted on something that already carries it. */
export function readBlocks(root: HTMLElement): Block[] {
  const filled = new Map<Element, boolean>();
  const onItsOwn = (e: Element | null): boolean => {
    if (!e || e === root) return false;
    let v = filled.get(e);
    if (v === undefined) {
      const c = getComputedStyle(e);
      const alpha = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c.backgroundColor);
      // Lettering split for its entrance is hidden from screen readers piece by piece (its parent carries the line), yet it is what is seen.
      const unseen = e.matches("[aria-hidden='true']") && !e.parentElement?.closest("[aria-label]");
      v = unseen || e.matches("[data-solid], [data-plain], .sr-only, [hidden]") || (alpha ? Number(alpha[1]) : 1) > 0.6 || onItsOwn(e.parentElement);
      filled.set(e, v);
    }
    return v;
  };
  const out: Block[] = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const frames = new Map<HTMLElement, DOMRect>();
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement;
    if (!e || !n.textContent?.trim() || onItsOwn(e)) continue;
    const host = e.closest<HTMLElement>("[data-set], [data-place]") ?? e.closest<HTMLElement>("[data-hold], [data-beat]");
    if (!host || !root.contains(host)) continue;
    range.selectNodeContents(n);
    const b = range.getBoundingClientRect();
    if (b.width < 4 || b.height < 4) continue;
    let f = frames.get(host);
    if (!f) frames.set(host, (f = host.getBoundingClientRect()));
    const s = getComputedStyle(e), pale = isPale(e.closest("[data-surface]") ?? e);
    out.push({ host, x0: b.left - f.left, y0: b.top - f.top, x1: b.right - f.left, y1: b.bottom - f.top, pale, need: parseFloat(s.fontSize) >= 30 ? 0.7 : 1 });
  }
  // Lines under one another become one column, so the picture has one calm patch rather than stripes.
  for (let again = true; again; ) {
    again = false;
    for (let i = 0; i < out.length && !again; i++)
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i], b = out[j];
        if (a.host !== b.host || a.pale !== b.pale || a.need !== b.need) continue;
        const across = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), down = Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1);
        const beside = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0 && across > -90;
        if (!beside && (across < 0.4 * Math.min(a.x1 - a.x0, b.x1 - b.x0) || down > 64)) continue;
        a.x0 = Math.min(a.x0, b.x0);
        a.y0 = Math.min(a.y0, b.y0);
        a.x1 = Math.max(a.x1, b.x1);
        a.y1 = Math.max(a.y1, b.y1);
        out.splice(j, 1);
        again = true;
        break;
      }
  }
  return out;
}
