"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, m } from "motion/react";

const loadMotionFeatures = () => import("@/lib/motionFeatures").then((mod) => mod.default);
import { ArrowRight, ChevronDown, Menu, MessageSquare, X } from "lucide-react";
import { AskButton } from "@/components/assistant/AssistantSheet";
import { Logo } from "@/components/brand/Logo";
import { SoundToggle } from "./SoundToggle";
import { buttonClass } from "@/components/ui/Button";
import { primaryNav, site, type NavGroup, type NavLink } from "@/content/site";
import { getLenis } from "@/lib/lenis";
import { INTRO_EVENT, TRANSITION_END_EVENT } from "@/lib/motion";
import { cn } from "@/lib/cn";
import styles from "./Header.module.css";

type Surface = "bone" | "bone-2" | "carbon" | "forge" | "patina";

const isGroup = (n: NavLink | NavGroup): n is NavGroup => "items" in n;

/** Reads the surface under the header so its colours always contrast. */
function useSurfaceUnderHeader(ref: React.RefObject<HTMLElement | null>) {
  const [surface, setSurface] = useState<Surface>("forge");
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const h = ref.current?.offsetHeight ?? 72;
      // Look through full-screen overlays (loader, transition plates, cursor,
      // menus) and the header itself to the page content underneath, so the
      // header is already right when an overlay lifts.
      const content = document
        .elementsFromPoint(24, h + 2)
        .find((el) => !ref.current?.contains(el) && !el.closest("[data-overlay]"));
      const s = content?.closest<HTMLElement>("[data-surface]")?.dataset.surface as Surface | undefined;
      // While a page-transition plate covers the page, the header sits on the plate.
      if (document.documentElement.classList.contains("pt-header")) setSurface("carbon");
      else if (s) setSurface(s);
      setScrolled(window.scrollY > 24);
    };
    // elementsFromPoint hit-tests every layer at the point, so during a scroll
    // it runs at most every ~90 ms, with one more read once scrolling stops.
    let lastRead = 0;
    let trail = 0;
    const onScroll = () => {
      window.clearTimeout(trail);
      trail = window.setTimeout(() => {
        if (!raf) raf = requestAnimationFrame(read);
      }, 100);
      const now = performance.now();
      if (raf || now - lastRead < 90) return;
      lastRead = now;
      raf = requestAnimationFrame(read);
    };
    read();
    // Re-read after the route paints.
    const t = window.setTimeout(read, 60);
    const t2 = window.setTimeout(read, 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // The brand intro covers the page at first; read again as it opens and ends.
    window.addEventListener("cn:intro-opening", onScroll);
    window.addEventListener(INTRO_EVENT, onScroll);
    window.addEventListener(TRANSITION_END_EVENT, onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("cn:intro-opening", onScroll);
      window.removeEventListener(INTRO_EVENT, onScroll);
      window.removeEventListener(TRANSITION_END_EVENT, onScroll);
      window.clearTimeout(t);
      window.clearTimeout(t2);
      window.clearTimeout(trail);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, pathname]);

  return { surface, scrolled };
}

function PanelLink({ item, pathname, onPick }: { item: NavLink; pathname: string; onPick: () => void }) {
  return (
    <Link href={item.href} className={styles.panelLink} aria-current={pathname === item.href ? "page" : undefined} onClick={onPick}>
      <span className="block">{item.label}</span>
      {item.description && <span className="mt-0.5 block text-small text-[var(--color-ash)]">{item.description}</span>}
    </Link>
  );
}

function Dropdown({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | null>(null);
  const active = group.items.some((i) => pathname === i.href || pathname.startsWith(i.href + "/"));

  // Close on route change (adjusting state during render when a prop changes).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Keep the panel on screen: measured as it opens, nudged sideways if an
  // edge would pass the window's margin (narrow desktop windows).
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!open || !el) return;
    el.style.translate = "";
    const r = el.getBoundingClientRect();
    const edge = 16;
    let dx = 0;
    if (r.right > window.innerWidth - edge) dx = window.innerWidth - edge - r.right;
    if (r.left + dx < edge) dx = edge - r.left;
    if (dx) el.style.translate = `${Math.round(dx)}px 0`;
  }, [open]);

  const hover = (v: boolean) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setOpen(v), v ? 60 : 160);
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => hover(true)}
      onMouseLeave={() => hover(false)}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={btnRef}
        type="button"
        className={cn(styles.navItem, active && styles.active)}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {group.label}
        <ChevronDown aria-hidden size={14} strokeWidth={1.5} className={cn(styles.chev, open && styles.chevOpen)} />
      </button>
      <div
        ref={panelRef}
        id={id}
        className={cn(styles.panel, group.columns && styles.panelWide, group.align === "end" && styles.panelEnd, open && styles.panelOpen)}
        data-surface="carbon"
        hidden={!open}
      >
        {group.columns ? (
          // A long menu set side by side, one column per kind of link, so the
          // whole menu fits one screen instead of scrolling as a single list.
          <div className={styles.columns}>
            {group.columns.map((col) => {
              const headId = `${id}-${col.label.replace(/\W+/g, "-").toLowerCase()}`;
              return (
                <div key={col.label} className={styles.column}>
                  <p id={headId} className={cn("t-label", styles.columnHead)}>
                    {col.label}
                  </p>
                  <ul aria-labelledby={headId} className="grid gap-px">
                    {col.items.map((item) => (
                      <li key={item.href}>
                        <PanelLink item={item} pathname={pathname} onPick={() => setOpen(false)} />
                      </li>
                    ))}
                  </ul>
                  {col.more && (
                    <Link
                      href={col.more.href}
                      className={styles.more}
                      aria-current={pathname === col.more.href ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <span className="block">
                        {col.more.label}
                        <ArrowRight aria-hidden size={14} strokeWidth={1.5} className={styles.moreArrow} />
                      </span>
                      {col.more.description && <span className="mt-0.5 block text-small text-[var(--color-ash)]">{col.more.description}</span>}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <ul className="grid gap-px">
            {group.items.map((item) => (
              <li key={item.href}>
                <PanelLink item={item} pathname={pathname} onPick={() => setOpen(false)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  onNavigate,
  pathname,
}: {
  open: boolean;
  /** Close and return focus to the menu button (Escape, close button). */
  onClose: () => void;
  /** Close because a link was followed; focus moves with the new page. */
  onNavigate: () => void;
  pathname: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    const first = panelRef.current?.querySelector<HTMLElement>("button, a");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>("a, button");
        const a = f[0];
        const z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      getLenis()?.start();
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const links: NavLink[] = primaryNav.flatMap((n) => (isGroup(n) ? n.items.filter((i) => !i.href.startsWith("/industries/")) : [n]));

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panelRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-surface="carbon"
          data-overlay
          data-lenis-prevent
          className={styles.mobile}
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
        >
          <div className="container-page flex h-[var(--header-h)] items-center justify-between">
            <Link href="/" onClick={onNavigate} aria-label="CodeNicely home">
              <Logo className="h-8 w-auto" />
            </Link>
            <button type="button" onClick={onClose} className={styles.iconBtn} aria-label="Close menu">
              <X size={22} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-page pb-10">
            <ol className="mt-4 border-t border-[var(--rule)]">
              {links.map((l, i) => (
                <m.li
                  key={l.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 + i * 0.03, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-[var(--rule)]"
                >
                  <Link
                    href={l.href}
                    onClick={onNavigate}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className="flex items-baseline gap-4 py-3.5"
                  >
                    <span className="t-display text-display-s">{l.label}</span>
                  </Link>
                </m.li>
              ))}
            </ol>
            <div className="mt-8 grid gap-3">
              <Link href="/contact" onClick={onNavigate} className={buttonClass("primary", "w-full")}>
                Talk to us
              </Link>
              <AskButton className={buttonClass("secondary", "w-full")} onBeforeOpen={onNavigate}>
                <MessageSquare size={16} strokeWidth={1.5} aria-hidden /> Ask CodeNicely
              </AskButton>
              <a href={site.phones[0].href} className="t-note py-2 text-[var(--color-ash)]">
                US {site.phones[0].display}
              </a>
            </div>
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function Header() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { surface, scrolled } = useSurfaceUnderHeader(ref);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setMenuOpen(false);
    requestAnimationFrame(() => menuBtnRef.current?.focus());
  }, []);
  const navigate = useCallback(() => setMenuOpen(false), []);
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMenuOpen(false);
  }

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <header
        ref={ref}
        data-surface={surface}
        className={cn(styles.header, scrolled && styles.scrolled)}
      >
        <div className="container-page flex h-full items-center justify-between gap-6">
          <Link href="/" className={styles.logo} aria-label="CodeNicely home">
            <Logo priority className="h-[30px] w-auto lg:h-[34px]" />
          </Link>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((n) => (
                <li key={n.label}>
                  {isGroup(n) ? (
                    <Dropdown group={n} pathname={pathname} />
                  ) : (
                    <Link
                      href={n.href}
                      className={cn(styles.navItem, (pathname === n.href || pathname.startsWith(n.href + "/")) && styles.active)}
                      aria-current={pathname === n.href ? "page" : undefined}
                    >
                      {n.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a href={site.phones[0].href} className={cn(styles.phone, "hidden 2xl:inline-flex")}>
              <span className="t-note text-[var(--on-surface-2)]">US</span>
              <span className="t-tabular">{site.phones[0].display}</span>
            </a>
            <AskButton className={styles.ask}>
              <MessageSquare size={18} strokeWidth={1.5} aria-hidden />
              <span className="hidden md:inline">Ask</span>
              <span className="sr-only md:hidden">Ask CodeNicely</span>
            </AskButton>
            <SoundToggle className={styles.iconBtn} />
            {/* Visibility lives on wrappers: CSS-module display rules are unlayered and would beat Tailwind’s `hidden`. */}
            <div className="hidden sm:block">
              <Link href="/contact" className={cn(buttonClass("primary"), styles.cta)}>
                Talk to us
              </Link>
            </div>
            <div className="xl:hidden">
            <button
              ref={menuBtnRef}
              type="button"
              className={styles.iconBtn}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={22} strokeWidth={1.5} aria-hidden />
            </button>
            </div>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={close} onNavigate={navigate} pathname={pathname} />
    </LazyMotion>
  );
}
