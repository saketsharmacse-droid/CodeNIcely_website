import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The official site's About page lives at /why-codenicely; common guesses land there.
  async redirects() {
    return [
      { source: "/about", destination: "/why-codenicely", permanent: true },
      { source: "/about-us", destination: "/why-codenicely", permanent: true },
      { source: "/leadership", destination: "/why-codenicely#leadership", permanent: true },
      { source: "/team", destination: "/why-codenicely#leadership", permanent: true },
    ];
  },
  // Models, maps and stills are large and change only with a release: keep them for a day, and refresh them quietly after that.
  async headers() {
    return [{ source: "/3d/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
