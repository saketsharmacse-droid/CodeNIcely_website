"use client";

/**
 * Wraps a heading's words or characters in inline spans (never inline-blocks:
 * those break the face's kerning and change the line's width). Spaces stay
 * plain text, so lines wrap exactly as before.
 */
export function wrapText(root: HTMLElement, className: string, by: "words" | "chars"): HTMLElement[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
  const out: HTMLElement[] = [];
  for (const t of texts) {
    const value = t.nodeValue ?? "";
    if (!value.trim()) continue;
    const parts = by === "words" ? value.split(/(\s+)/) : Array.from(value);
    const frag = document.createDocumentFragment();
    for (const p of parts) {
      if (p === "") continue;
      if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
      else {
        const s = document.createElement("span");
        s.className = className;
        s.textContent = p;
        frag.appendChild(s);
        out.push(s);
      }
    }
    t.replaceWith(frag);
  }
  return out;
}

/** Undoes wrapText, keeping anything placed inside the spans since. */
export function unwrap(spans: HTMLElement[]) {
  for (const s of spans) {
    const parent = s.parentNode;
    if (!parent) continue;
    s.replaceWith(...Array.from(s.childNodes));
    parent.normalize();
  }
}
