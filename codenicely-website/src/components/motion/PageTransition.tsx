"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { footerColumns, primaryNav, type NavLink } from "@/content/site";
import { loadGsap } from "@/lib/gsap";
import { TRANSITION_END_EVENT, TRANSITION_LIFT_EVENT } from "@/lib/motion";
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
            gsap
              .timeline({ onComplete: resolve })
              .set([back, front], { yPercent: 100 })
              .set(title, { yPercent: 110, autoAlpha: 0 })
              .set(line, { scaleX: 0 })
              .to(back, {
                yPercent: 0,
                duration: 0.5,
                ease: "expo.inOut",
                // The header takes the plate's colours as the leading edge passes its middle.
                onUpdate: () => {
                  if (back.getBoundingClientRect().top <= mid) setHeader(true);
                },
              })
              .to(front, { yPercent: 0, duration: 0.5, ease: "expo.inOut" }, 0.07)
              .call(() => {
                html.classList.add("pt-covered");
                setHeader(true);
              }, undefined, 0.48)
              .to(title, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: "expo.out" }, 0.26)
              .to(line, { scaleX: 1, duration: 0.6, ease: "expo.inOut" }, 0.3);
            // Navigate as soon as the page is covered; the title keeps settling meanwhile.
            gsap.delayedCall(0.58, resolve);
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
        gsap
          .timeline({
            onComplete: () => {
              setHeader(false);
              el.dataset.active = "false";
              s.busy = false;
              s.covered = null;
              window.dispatchEvent(new Event(TRANSITION_END_EVENT));
            },
          })
          // The title travels faster than its plate: a little depth.
          .to(title, { yPercent: -70, autoAlpha: 0, duration: 0.42, ease: "power3.in" }, 0)
          .to(line, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.4, ease: "power3.in" }, 0)
          .to(front, { yPercent: -100, duration: 0.62, ease: "expo.inOut" }, 0.06)
          .to(
            back,
            {
              yPercent: -100,
              duration: 0.62,
              ease: "expo.inOut",
              // The trailing plate uncovers the header last: the new page's colours then.
              onUpdate: () => {
                if (back.getBoundingClientRect().bottom <= mid) setHeader(false);
              },
            },
            0.13,
          )
          .set(line, { transformOrigin: "0% 50%" });
      });
    };
    revealRef.current = reveal;

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      html.classList.remove("pt-covered", "pt-header");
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
