import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { FooterSignature } from "@/components/brand/FooterSignature";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { FooterClocks } from "./FooterClocks";
import { CopyEmail } from "./CopyEmail";
import { footerColumns, industriesFooter, legalLinks, marketPages, site, whereWeWork } from "./footerData";

/** The year is read when the page is built or revalidated, not per request. */
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

type Item = { label: string; href: string; external?: boolean };

function FooterLink({ item }: { item: Item }) {
  if (item.external) {
    // The last word and the arrow are kept together, so the arrow never wraps onto a line of its own.
    const cut = item.label.lastIndexOf(" ");
    const head = cut < 0 ? "" : item.label.slice(0, cut + 1);
    const last = cut < 0 ? item.label : item.label.slice(cut + 1);
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-h">
        {head}
        <span className="whitespace-nowrap">
          {last}
          <ArrowUpRight aria-hidden size={13} strokeWidth={1.5} className="ml-1 inline-block align-[-1px] text-[var(--on-surface-2)]" />
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={item.href} className="link-h">
      {item.label}
    </Link>
  );
}

/**
 * The footer, on the page grid. Every block starts on a grid line and every
 * column heading sits on one baseline:
 *   1. studio, conversation (email, booking) and offices in three columns;
 *   2. the official link groups across the full width;
 *   3. the legal line; 4. WE CODE NICELY., rising out of the bottom edge.
 */
export function Footer() {
  // The long Company group goes last: it then pairs cleanly on small screens
  // and, on large ones, starts on the same grid line as the offices above.
  const columns = footerColumns.map((c) => ({ label: c.label, items: c.items as readonly Item[] }));
  const groups = [
    ...columns.filter((g) => g.items.length <= 7),
    { label: "Industries", items: industriesFooter as Item[] },
    ...columns.filter((g) => g.items.length > 7),
  ];

  return (
    <footer data-surface="carbon" className="relative overflow-hidden">
      <div className="container-page pt-[clamp(4rem,8vw,7rem)]">
        {/* 1 — Studio, conversation, offices: three equal columns on the grid */}
        <div className="grid-page gap-y-14">
          <div className="col-span-full md:col-span-4 lg:col-span-4">
            <Logo className="h-10 w-auto" />
            <p className="mt-6 max-w-[30ch] text-[var(--on-surface-2)]">{site.descriptor}</p>
            <p className="t-label mt-10 text-[var(--on-surface-2)]">Where we work</p>
            <ul className="mt-3 flex max-w-[34ch] flex-wrap gap-x-5 gap-y-1.5 text-small">
              {whereWeWork.map((w) => (
                <li key={w}>
                  <Link href={marketPages[w]} className="link-u">
                    {w}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <FooterClocks />
            </div>
          </div>
          <div className="col-span-full md:col-span-4 lg:col-span-4">
            <p className="t-label text-[var(--on-surface-2)]">Start a conversation</p>
            <div className="mt-5">
              <CopyEmail email={site.email} />
            </div>
            <div className="mt-8">
              <ButtonLink href={site.booking}>Book a Free Consultation</ButtonLink>
            </div>
          </div>
          <div className="col-span-full grid gap-x-8 gap-y-10 sm:grid-cols-2 md:col-span-8 md:grid-cols-3 lg:col-span-4 lg:grid-cols-2">
            {site.phones.map((p) => (
              <div key={p.href}>
                <p className="t-label text-[var(--on-surface-2)]">{p.label === "US" ? "United States" : "India"}</p>
                <a href={p.href} className="link-h t-tabular mt-5 block whitespace-nowrap">
                  {p.display}
                </a>
                <p className="mt-1.5 text-small text-[var(--on-surface-2)]">{p.note}</p>
              </div>
            ))}
            <div className="sm:col-span-2 md:col-span-1 lg:col-span-2">
              <p className="t-label text-[var(--on-surface-2)]">Office</p>
              <address className="mt-5 text-small not-italic text-[var(--on-surface-2)]">
                {site.address.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
            </div>
          </div>
        </div>

        <div aria-hidden className="mt-[clamp(3.5rem,7vw,6rem)] h-px bg-[var(--rule)]" />

        {/* 2 — The official link groups, full width. The long Company group runs
            in two columns so every group ends at about the same depth. */}
        <nav aria-label="Footer" className="grid-page gap-y-12 pt-10 pb-[clamp(3.5rem,7vw,6rem)]">
          {groups.map((g) => {
            const wide = g.items.length > 7;
            return (
              <div key={g.label} className={cn(wide ? "col-span-4 md:col-span-4 lg:col-span-4" : "col-span-2 md:col-span-2 lg:col-span-2")}>
                <h2 className="t-label text-[var(--on-surface-2)]">{g.label}</h2>
                <ul
                  className={cn("mt-5 grid gap-x-6 gap-y-3 text-small", wide && "grid-flow-col grid-cols-2")}
                  style={wide ? { gridTemplateRows: `repeat(${Math.ceil(g.items.length / 2)}, auto)` } : undefined}
                >
                  {g.items.map((item) => (
                    <li key={item.label}>
                      <FooterLink item={item} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* 3 — Legal line */}
        <div className="grid-page gap-y-4 border-t border-[var(--rule)] py-7 text-small text-[var(--on-surface-2)]">
          <p className="col-span-full lg:col-span-3">
            © <CopyrightYear /> {site.legalName}
          </p>
          <ul className="col-span-full flex flex-wrap gap-x-6 gap-y-2 lg:col-span-5">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-h">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="col-span-full flex flex-wrap gap-x-6 gap-y-2 lg:col-span-4 lg:justify-end">
            {site.social.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-h inline-flex items-center gap-1">
                  {s.label}
                  <ArrowUpRight aria-hidden size={13} strokeWidth={1.5} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* 4 — The last words on every page, rising out of the bottom edge. */}
        <FooterSignature />
      </div>
    </footer>
  );
}
