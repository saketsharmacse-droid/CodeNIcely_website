"use client";

import type { Pattern } from "./index";

/**
 * Focus: a long sequence of capabilities read one at a time. On wide screens
 * the row crossing the reading line (55% of the screen) becomes the active
 * one; while the reader is inside the list, the other rows' titles step back
 * to 58% ink (the approved ProcessTrack language) and the active title leans
 * and takes the wonk alternates (width-neutral). Rows keep their own entrance;
 * this pattern only toggles attributes, so CSS owns every property it changes.
 * Phones and tablets read the list as it is: there, one row fills the screen.
 */
export const focus: Pattern = (root, { ScrollTrigger, wide, undo }) => {
  if (!wide) return;
  const rows = Array.from(root.children) as HTMLElement[];
  const line = "top 55%";
  ScrollTrigger.create({
    trigger: root,
    start: line,
    end: "bottom 55%",
    onToggle: (self) => root.toggleAttribute("data-focusing", self.isActive),
  });
  for (const row of rows) {
    ScrollTrigger.create({
      trigger: row,
      start: line,
      end: "bottom 55%",
      onToggle: (self) => row.toggleAttribute("data-active", self.isActive),
    });
  }
  undo(() => {
    root.removeAttribute("data-focusing");
    rows.forEach((r) => r.removeAttribute("data-active"));
  });
};
