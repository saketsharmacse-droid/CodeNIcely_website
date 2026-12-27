"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * A published figure written as text ("30L+", "2.5L+", "100%", "1,000"):
 * the number inside it counts up once, the first time it is seen, and the
 * rest of the text stays as written. The final text is rendered on the
 * server and kept as an invisible sizer, so the figure's box never changes
 * width while it counts; assistive technology reads the final text only.
 * Text without a countable number ("YC", "#1") is left alone.
 */
const NUM = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

export function CountText({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const m = NUM.exec(value);
  const target = m ? Number(m[2].replace(/,/g, "")) : 0;
  const countable = !!m && !m[1].includes("#") && target >= 2;

  useEffect(() => {
    const el = ref.current;
    if (!el || !m || !countable || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: leave it.
    const [, pre, num, post] = m;
    const dp = num.includes(".") ? num.split(".")[1].length : 0;
    const commas = num.includes(",");
    const show = (v: number) => {
      const s = dp ? v.toFixed(dp) : String(Math.round(v));
      el.textContent = pre + (commas ? Number(s).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp }) : s) + post;
    };
    show(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1300);
          show(target * (1 - Math.pow(1 - t, 4)));
          if (t < 1) raf = requestAnimationFrame(tick);
          else el.textContent = value;
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
    // m is derived from value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, countable, target]);

  if (!countable) return <>{value}</>;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-grid [&>*]:[grid-area:1/1]">
        <span className="invisible">{value}</span>
        <span ref={ref}>{value}</span>
      </span>
    </>
  );
}
