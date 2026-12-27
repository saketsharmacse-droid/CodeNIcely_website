import styles from "./day.module.css";

type Moment = { time: string; title: string; body: string };

/** "9:30 AM" → 9.5; "9:30 AM – 5:00 PM" → [9.5, 17]; anything else → null (all day). */
function hours(t: string): [number, number] | null {
  const one = (s: string) => {
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(s.trim());
    if (!m) return null;
    let h = Number(m[1]) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    return h + Number(m[2]) / 60;
  };
  const parts = t.split(/[–-]/).map(one);
  if (parts.some((p) => p === null)) return null;
  return [parts[0]!, (parts[1] ?? parts[0])!];
}

const START = 8;
const END = 19;
const pos = (h: number) => `${((h - START) / (END - START)) * 100}%`;

/**
 * A founder's day while we build, on a clock drawn to scale: points for the
 * two fixed moments, a band for the working sprint, and a dotted line for
 * updates that arrive whenever something worth knowing happens.
 */
export function DayLine({ moments }: { moments: Moment[] }) {
  const ticks = Array.from({ length: END - START + 1 }, (_, i) => START + i);
  return (
    <div className={styles.day}>
      <div className={styles.chart} aria-hidden data-inview="">
        <div className={styles.scale}>
          {ticks.map((h) => (
            <span key={h} className="t-note t-tabular" style={{ left: pos(h) }}>
              {h > 12 ? h - 12 : h}
              {h >= 12 ? "pm" : "am"}
            </span>
          ))}
        </div>
        <div className={styles.lanes}>
          {moments.map((m, i) => {
            const r = hours(m.time);
            const kind = !r ? "all" : r[0] === r[1] ? "point" : "band";
            return (
              <div key={m.title} className={styles.lane} style={{ ["--i" as string]: i }}>
                <span
                  className={styles[kind]}
                  style={r ? { left: pos(r[0]), width: kind === "band" ? `calc(${pos(r[1])} - ${pos(r[0])})` : undefined } : undefined}
                />
                <span className={`t-note ${styles.laneLabel}`} style={r && r[0] > 15 ? { right: `calc(100% - ${pos(r[0])})` } : { left: r ? pos(r[0]) : "0%" }}>
                  {m.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <ol className={styles.list}>
        {moments.map((m, i) => (
          <li key={m.title} className={styles.item} data-reveal style={{ ["--reveal-delay" as string]: i * 90 }}>
            <p className="t-label t-tabular text-[var(--accent-text)]">{m.time}</p>
            <h3 className="t-display mt-2 text-display-s">{m.title}</h3>
            <p className="mt-3 text-small text-[var(--on-surface-2)]">{m.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
