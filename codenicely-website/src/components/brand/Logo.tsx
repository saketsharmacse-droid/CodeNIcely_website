import Image from "next/image";

/** The official CodeNicely badge, unaltered (source: media/logo1.webp). */
export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/codenicely-badge.webp"
      alt="CodeNicely"
      width={936}
      height={497}
      priority={priority}
      sizes="120px"
      className={className ?? "h-auto w-auto"}
    />
  );
}
