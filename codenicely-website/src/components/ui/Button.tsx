import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "quiet";

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  /** External links open in a new tab and say so to assistive tech. */
  external?: boolean;
  icon?: "arrow" | "none";
} & Omit<ComponentProps<"a">, "href" | "children" | "className">;

export function ButtonLink({ href, children, variant = "primary", className, external, icon = "arrow", ...rest }: Props) {
  const isExternal = external ?? /^(https?:|mailto:|tel:)/.test(href);
  const newTab = isExternal && href.startsWith("http");
  const Icon = newTab ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      <span className={styles.label}>{children}</span>
      {icon === "arrow" && <Icon aria-hidden className={styles.icon} size={18} strokeWidth={1.5} />}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );
  const cls = cn(styles.button, styles[variant], className);
  // Solid and outlined buttons get a light magnetic pull (components/motion/Cursor).
  const magnetic = variant === "quiet" ? undefined : "";
  if (isExternal) {
    return (
      <a href={href} className={cls} data-magnetic={magnetic} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} data-magnetic={magnetic} {...rest}>
      {inner}
    </Link>
  );
}

export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(styles.button, styles[variant], className);
}
