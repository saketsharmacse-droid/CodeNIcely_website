"use client";

import type { Pattern } from "./index";

/**
 * Thread: a sequence in time. A 1 px ember spine is drawn down the list with
 * the scroll, its head held at the reading line (60% of the screen), and each
 * entry's node and date turn solid as the spine reaches them. The spine and
 * nodes are pseudo-elements placed outside the text column, so layout is
 * unchanged; GSAP only moves the registered `--thread` property and toggles
 * `data-reached`. CSS (globals.css, "Thread") draws everything, and only
 * while `data-threading` is set, so without scripts the list is plain.
 */
export const thread: Pattern = (root, { gsap, ScrollTrigger, undo }) => {
  const rows = Array.from(root.children) as HTMLElement[];
  if (!rows.length) return;
  root.setAttribute("data-threading", "");
  const line = "top 60%";
  gsap.fromTo(root, { "--thread": 0 }, { "--thread": 1, ease: "none", scrollTrigger: { trigger: root, start: line, end: "bottom 60%", scrub: true } });
  for (const row of rows) {
    // Reached from the moment the spine gets to the row, and stays reached
    // below it. (onToggle with end "max" reads inactive at the very bottom,
    // where progress is exactly 1, so the states are set per callback.)
    const on = () => row.setAttribute("data-reached", "");
    ScrollTrigger.create({
      trigger: row,
      start: line,
      onEnter: on,
      onEnterBack: on,
      onLeave: on,
      onLeaveBack: () => row.removeAttribute("data-reached"),
    });
  }
  undo(() => {
    root.removeAttribute("data-threading");
    rows.forEach((r) => r.removeAttribute("data-reached"));
  });
};
