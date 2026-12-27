"use client";

import { useEffect, useState } from "react";

const ZONES = [
  { label: "Raipur", tz: "Asia/Kolkata" },
  { label: "US East", tz: "America/New_York" },
];

function fmt(tz: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
}

/** Local time in the two places CodeNicely answers from. Updates once a minute. */
export function FooterClocks() {
  const [now, setNow] = useState<string[] | null>(null);
  useEffect(() => {
    const tick = () => setNow(ZONES.map((z) => fmt(z.tz)));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <dl className="flex gap-8">
      {ZONES.map((z, i) => (
        <div key={z.tz}>
          <dt className="t-note text-[var(--on-surface-2)]">{z.label}</dt>
          <dd className="t-tabular mt-1 text-small font-medium" suppressHydrationWarning>
            {now ? now[i] : "--:--"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
