"use client";

import { useEffect } from "react";
import { INTRO_EVENT, TRANSITION_LIFT_EVENT } from "@/lib/motion";
import { hydrated } from "@/lib/hydrated";

const SELECTOR = "[data-reveal], [data-inview], .mark[data-draw]";


/**
 * One observer for the whole site. Elements marked with data-reveal (or
 * data-inview) receive the attribute data-in the first time they enter the
 * viewport. Styling lives in CSS, so content stays visible without JS and
 * under reduced motion. New routes are picked up with a MutationObserver.
 */
export function RevealObserver() {
  useEffect(() => {
    const seen = new WeakSet<Element>();
    const pending = new Set<Element>();
    const started = performance.now();
    let timer = 0;

    // While the page is covered (the intro loader until its signature lifts,
    // a page-transition plate), entrances wait, so they play as the page is
    // uncovered rather than unseen.
    const html = document.documentElement;
    const held = new Set<Element>();
    const covered = () =>
      html.classList.contains("pt-covered") || (html.classList.contains("intro-run") && !html.classList.contains("intro-open"));
    const mark = (el: Element) => {
      if (covered()) held.add(el);
      else el.setAttribute("data-in", "");
    };
    const release = () => {
      if (covered()) return;
      held.forEach((el) => el.setAttribute("data-in", ""));
      held.clear();
    };
    window.addEventListener(TRANSITION_LIFT_EVENT, release);
    window.addEventListener("cn:intro-opening", release);
    window.addEventListener(INTRO_EVENT, release);

    // Elements start hidden only once this observer is running (html.rv), so
    // if the app's scripts never arrive the content simply stays visible.
    // On a first load that is under the loader. If the loader has already
    // gone (a very slow device), whatever is on screen is marked first, so
    // nothing visible is ever hidden again.
    if (!covered()) {
      const vh = window.innerHeight;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        // Only elements React has hydrated: an attribute set before then is a
        // hydration mismatch. The rest go through the observer as usual.
        if (r.bottom > 0 && r.top < vh && r.width > 0 && hydrated(el)) el.setAttribute("data-in", "");
      });
    }
    html.classList.add("rv");

    // Elements seen before their segment hydrated wait here (3 s at most).
    const flush = () => {
      timer = 0;
      const late = performance.now() - started > 3000;
      for (const el of pending) {
        if (late || hydrated(el)) {
          mark(el);
          pending.delete(el);
        }
      }
      if (pending.size) timer = window.setTimeout(flush, 60);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          if (hydrated(e.target)) mark(e.target);
          else {
            pending.add(e.target);
            if (!timer) timer = window.setTimeout(flush, 60);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const watch = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      io.observe(el);
    };
    const scan = (root: ParentNode) => root.querySelectorAll(SELECTOR).forEach(watch);

    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches(SELECTOR)) watch(n);
          scan(n);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener(TRANSITION_LIFT_EVENT, release);
      window.removeEventListener("cn:intro-opening", release);
      window.removeEventListener(INTRO_EVENT, release);
      clearTimeout(timer);
    };
  }, []);

  return null;
}
