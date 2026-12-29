import Link from "next/link";
import { TeamMoment } from "@/components/media/TeamMoment";
import { HangingWires } from "@/components/wire/HangingWires";
import { principles, reasons } from "@/content/services";
import { teamPhoto } from "@/content/company";
import styles from "./home.module.css";

/**
 * The people: one line of large type, the team's own pictures hung as
 * prints on a wire, then why clients stay (official copy).
 */
export function PeopleChapter() {
  return (
    <section data-handoff data-surface="bone-2" className={styles.people} aria-labelledby="people-title">
      <div className="container-page pt-[var(--section-y)]">
        <h2 id="people-title" data-rattle className={`t-display text-display-xl ${styles.bigLine}`}>
          <span className="block">Built by people</span>
          <span className={`block ${styles.indent}`}>
            you can <span className="mark" data-draw>meet</span>.
          </span>
        </h2>
        <p className="mt-10 max-w-[30ch] t-display text-display-s" data-reveal>
          AI speed. Senior judgement. A partner who stays.
        </p>
        <p className="mt-6" data-reveal>
          <Link href="/our-space" className="link-u font-medium">
            Step into our space
          </Link>
        </p>
      </div>

      <div className={styles.prints} data-hangers>
        <HangingWires tone="light" />
        <ul className={`container-page ${styles.printRow}`}>
          <li data-hang className={styles.print}>
            <span className={styles.thread} aria-hidden />
            <figure className={styles.printCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={teamPhoto.src} alt={teamPhoto.alt} width={teamPhoto.width} height={teamPhoto.height} loading="lazy" decoding="async" />
              <figcaption className="t-note">Five years of CodeNicely, together.</figcaption>
            </figure>
          </li>
          <li data-hang className={`${styles.print} ${styles.printB}`}>
            <span className={styles.thread} aria-hidden />
            <TeamMoment caption="Run by real humans who care." className={styles.printCard} />
          </li>
        </ul>
      </div>

      <div className="container-page pb-[var(--section-y)]">
        <ol className="mt-16 grid gap-px border-y border-[var(--rule)] bg-[var(--rule)] sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
          {reasons.map((r, i) => (
            <li
              key={r.title}
              className="flex flex-col gap-4 bg-[var(--color-bone-2)] py-8 sm:px-6 sm:first:pl-0 lg:[&:nth-child(4n+1)]:pl-0"
              data-reveal
              style={{ ["--reveal-delay" as string]: i * 70 }}
            >
              <h3 className="t-display text-display-s">{r.title}</h3>
              <p className="text-small text-[var(--on-surface-2)]">{r.body}</p>
              <p className="t-note mt-auto pt-2">{r.note}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-16 grid gap-x-[var(--gutter)] md:grid-cols-2 lg:grid-cols-3">
          {principles.map((p, i) => (
            <li key={p.title} className="border-t border-[var(--rule-strong)] py-5" data-reveal style={{ ["--reveal-delay" as string]: i * 80 }}>
              <h3 className="font-medium">{p.title}</h3>
              <p className="mt-2 text-[var(--on-surface-2)]">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
