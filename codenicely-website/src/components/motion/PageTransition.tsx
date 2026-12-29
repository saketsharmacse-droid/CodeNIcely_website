"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { footerColumns, primaryNav, type NavLink } from "@/content/site";
import { loadGsap } from "@/lib/gsap";
import { TRANSITION_END_EVENT, TRANSITION_LIFT_EVENT } from "@/lib/motion";
import { warmWorld } from "@/components/world/warm";
import styles from "./PageTransition.module.css";

/* Destination names, from the site's own navigation. */
const titles = new Map<string, string>([["/", "Home"]]);
const addLinks = (links: NavLink[]) => links.forEach((l) => !l.external && !titles.has(l.href) && titles.set(l.href, l.label));
for (const item of primaryNav) {
  if ("items" in item) addLinks(item.items);
  else addLinks([item]);
}
footerColumns.forEach((g) => addLinks(g.items));

function titleFor(path: string, anchor: HTMLAnchorElement) {
  const known = titles.get(path);
  if (known) return known;
  const text = (anchor.getAttribute("aria-label") || anchor.textContent || "").replace(/\s+/g, " ").trim();
  if (text && text.length <= 42) return text;
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  return slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()) || "CodeNicely";
}

/** Two animation frames: the new route has been laid out and painted. */
const afterPaint = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/**
 * The sheet changes under a steady header. Two plates (forge, then carbon)
 * rise beneath the header carrying the destination's name; navigation starts
 * the moment the page is covered; as soon as the new route has painted, the
 * plates lift and the new page's own entrance plays as it is uncovered.
 *
 * The pages move with the sheet: the one you leave is pushed up as the plate
 * rises over it, the one you enter comes up behind the plate and settles last.
 *
 * html.pt-moving lasts from the click until everything has settled.
 * html.pt-covered marks the covered interval (RevealObserver holds new
 * entrances until the lift, TRANSITION_LIFT_EVENT); html.pt-header marks the
 * time the plate sits under the header, which then takes the plate's colour. App Router friendly: it intercepts ordinary
 * same-site link clicks and calls router.push, so the brand loader never
 * replays. Back/forward, modified clicks, new tabs, downloads, in-page
 * anchors and reduced motion are left alone.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const revealRef = useRef<() => void>(() => {});
  const state = useRef<{ busy: boolean; covered: Promise<void> | null; safety: number }>({
    busy: false,
    covered: null,
    safety: 0,
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => void loadGsap());

    // The header reads html.pt-header; nudge it when a plate edge crosses it.
    const nudgeHeader = () => window.dispatchEvent(new Event("scroll"));
    const headerMid = () => (document.querySelector("header")?.getBoundingClientRect().bottom ?? 64) / 2;
    const setHeader = (on: boolean) => {
      if (html.classList.contains("pt-header") === on) return;
      html.classList.toggle("pt-header", on);
      nudgeHeader();
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // files
      if (url.pathname === window.location.pathname) return; // same page (anchors, queries)
      const s = state.current;
      e.preventDefault();
      if (s.busy) return;
      s.busy = true;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      el.querySelector<HTMLElement>("[data-title]")!.textContent = titleFor(url.pathname, a);
      s.covered = loadGsap().then(
        ({ gsap }) =>
          new Promise<void>((resolve) => {
            el.dataset.active = "true";
            const [back, front] = el.querySelectorAll<HTMLElement>("[data-plate]");
            const title = el.querySelector("[data-title]");
            const line = el.querySelector("[data-line]");
            const mid = headerMid();
            const main = document.getElementById("main");
            html.classList.add("pt-moving");
            gsap
              .timeline({ onComplete: resolve })
              .to(main, { y: () => -window.innerHeight * 0.16, duration: 0.56, ease: "power2.inOut" }, 0)
              .set([back, front], { yPercent: 100 }, 0)
              .set(title, { yPercent: 110, autoAlpha: 0 }, 0)
              .set(line, { scaleX: 0 }, 0)
              .to(back, {
                yPercent: 0,
                duration: 0.5,
                ease: "power3.inOut",
                // The header takes the plate's colours as the leading edge passes its middle.
                onUpdate: () => {
                  if (back.getBoundingClientRect().top <= mid) setHeader(true);
                },
              }, 0)
              .to(front, { yPercent: 0, duration: 0.5, ease: "power3.inOut" }, 0.06)
              .call(() => {
                html.classList.add("pt-covered");
                setHeader(true);
              }, undefined, 0.54)
              .to(title, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: "power4.out" }, 0.24)
              .to(line, { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, 0.26);
            // Navigate as soon as the page is covered; the title keeps settling meanwhile.
            gsap.delayedCall(0.57, resolve);
          }),
      );
      void s.covered.then(() => router.push(href));
      // If the route never settles, lift the plates anyway.
      s.safety = window.setTimeout(() => reveal(), 6000);
    };

    const reveal = () => {
      const s = state.current;
      if (!s.busy) return;
      clearTimeout(s.safety);
      void Promise.all([s.covered, loadGsap(), afterPaint()]).then(([, { gsap }]) => {
        const [back, front] = el.querySelectorAll<HTMLElement>("[data-plate]");
        const title = el.querySelector("[data-title]");
        const line = el.querySelector("[data-line]");
        gsap.killTweensOf([title, line]);
        const mid = headerMid();
        // Let the new page's entrances run as it is uncovered.
        html.classList.remove("pt-covered");
        window.dispatchEvent(new Event(TRANSITION_LIFT_EVENT));
        const main = document.getElementById("main");
        gsap.killTweensOf(main);
        gsap
          .timeline({
            onComplete: () => {
              html.classList.remove("pt-moving");
              setHeader(false);
              el.dataset.active = "false";
              s.busy = false;
              s.covered = null;
              window.dispatchEvent(new Event(TRANSITION_END_EVENT));
            },
          })
          // The title travels faster than its plate: a little depth.
          .fromTo(main, { y: () => window.innerHeight * 0.14 }, { y: 0, duration: 0.95, ease: "power3.out", clearProps: "transform" }, 0.1)
          .to(title, { yPercent: -70, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0)
          .to(line, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.36, ease: "power2.in" }, 0)
          .to(front, { yPercent: -100, duration: 0.66, ease: "power3.inOut" }, 0.04)
          .to(
            back,
            {
              yPercent: -100,
              duration: 0.66,
              ease: "power3.inOut",
              // The trailing plate uncovers the header last: the new page's colours then.
              onUpdate: () => {
                if (back.getBoundingClientRect().bottom <= mid) setHeader(false);
              },
            },
            0.11,
          )
          .set(line, { transformOrigin: "0% 50%" });
      });
    };
    revealRef.current = reveal;

    // A page that is a world: its engine is fetched while the pointer is still on the link.
    const onOver = (e: PointerEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='/']");
      if (a) warmWorld(a.getAttribute("href")!.split(/[?#]/)[0]);
    };
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick, true);
      html.classList.remove("pt-covered", "pt-header", "pt-moving");
    };
  }, [router]);

  // Any route change while covered lifts the plates (redirects included).
  useEffect(() => {
    if (state.current.busy) revealRef.current();
  }, [pathname]);

  return (
    <div ref={root} className={styles.root} data-overlay aria-hidden data-active="false">
      <div data-plate className={styles.back} data-surface="forge" />
      <div data-plate className={styles.front} data-surface="carbon">
        <div className={styles.inner}>
          <span className={styles.mask}>
            <span data-title className={styles.title} />
          </span>
          <span data-line className={styles.line} />
        </div>
      </div>
    </div>
  );
}
