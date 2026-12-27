import type { CSSProperties } from "react";

/**
 * A photograph from /public/world, served as AVIF or WebP at 960, 1600 or
 * 2400 px wide, whichever the screen needs. All are licensed (Unsplash
 * License) and graded to the site's palette; see public/world/CREDITS.md.
 */
export function WorldPhoto({
  name,
  alt,
  sizes = "100vw",
  className,
  style,
  eager = false,
  width = 1600,
  height = 1067,
}: {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  width?: number;
  height?: number;
}) {
  const set = (ext: string) => [960, 1600, 2400].map((w) => `/world/${name}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`/world/${name}-1600.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}
