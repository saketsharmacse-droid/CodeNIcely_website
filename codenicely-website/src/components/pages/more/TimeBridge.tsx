"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import styles from "./time.module.css";

const RAIPUR = "Asia/Kolkata";

/** Minutes the zone is ahead of UTC at this instant (daylight saving included). */
function offset(tz: string, d: Date) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(d)
    .reduce<Record<string, number>>((a, x) => (x.type === "literal" ? a : { ...a, [x.type]: Number(x.value) }), {});
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return Math.round((asUtc - Math.floor(d.getTime() / 60000) * 60000) / 60000);
}

const hhmm = (min: number) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/**
 * Two clocks laid against each other: every hour of the visitor's city above
 * the same instant in Raipur, with a marker at the current time. It states
 * only the time difference, which is a fact, and leaves working hours to
 * the copy on the page.
 */
export function TimeBridge({ tz, city }: { tz: string; city: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const d = now ?? new Date(Date.UTC(2026, 0, 15, 12));
  const diff = offset(RAIPUR, d) - offset(tz, d);
  const localMin = Math.floor(d.getTime() / 60000) + offset(tz, d);
  const minuteOfDay = ((localMin % 1440) + 1440) % 1440;
  const h = Math.floor(Math.abs(diff) / 60);
  const m = Math.abs(diff) % 60;
  const gap = `${h}${m ? `:${String(m).padStart(2, "0")}` : ""} hour${h === 1 && !m ? "" : "s"}`;

  return (
    <div className={styles.bridge}>
      <p className="text-lead" style={now ? undefined : { visibility: "hidden" }}>
        Raipur is <strong className="font-medium">{gap} {diff >= 0 ? "ahead of" : "behind"}</strong> {city}
        {" "}today.
      </p>
      <div className={styles.rows} aria-hidden data-inview>
        <div className={styles.row}>
          <span className={cn("t-note", styles.rowLabel)}>{city}</span>
          <div className={styles.cells}>
            {Array.from({ length: 24 }, (_, i) => (
              <span key={i} className={cn("t-note t-tabular", i % 6 ? (i % 3 ? styles.minor3 : styles.minor6) : undefined)}>
                {String(i).padStart(2, "0")}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.row} style={now ? undefined : { visibility: "hidden" }}>
          <span className={cn("t-note", styles.rowLabel)}>Raipur</span>
          <div className={styles.cells}>
            {Array.from({ length: 24 }, (_, i) => (
              <span key={i} className={cn("t-note t-tabular", i % 6 ? (i % 3 ? styles.minor3 : styles.minor6) : undefined)}>
                {hhmm(i * 60 + diff)}
              </span>
            ))}
          </div>
        </div>
        {now && <span className={styles.past} style={{ width: `calc((100% - var(--label-w)) * ${minuteOfDay / 1440})` }} />}
        {now && <span className={styles.now} style={{ left: `calc(var(--label-w) + (100% - var(--label-w)) * ${minuteOfDay / 1440})` }} />}
      </div>
      <dl className={styles.clocks}>
        <div>
          <dt className="t-note text-[var(--on-surface-2)]">Now in {city}</dt>
          <dd className="t-display t-tabular text-display-s" suppressHydrationWarning>
            {now ? hhmm(localMin) : "--:--"}
          </dd>
        </div>
        <div>
          <dt className="t-note text-[var(--on-surface-2)]">Now in Raipur</dt>
          <dd className="t-display t-tabular text-display-s" suppressHydrationWarning>
            {now ? hhmm(localMin + diff) : "--:--"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
