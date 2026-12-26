import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const locales = ["en", "ar", "es", "fr", "de", "pt", "pt-pt", "tr", "zh", "ru", "hi", "ja"];

const legacyImageToolRedirects = locales.flatMap((locale) => [
  { source: `/${locale}/image-tools`, destination: `/${locale}`, permanent: true },
  { source: `/${locale}/image-tools/:path*`, destination: `/${locale}`, permanent: true },
]);

const retiredTennisRallyRedirects = locales.map((locale) => ({
  source: `/${locale}/games/tennis-rally`,
  destination: `/${locale}/games`,
  permanent: true,
}));

export default function nextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    output: "standalone",
    images: {
      unoptimized: true,
    },
    async redirects() {
      return [
        { source: "/image-tools", destination: "/", permanent: true },
        { source: "/image-tools/:path*", destination: "/", permanent: true },
        ...legacyImageToolRedirects,
        { source: "/games/tennis-rally", destination: "/games", permanent: true },
        ...retiredTennisRallyRedirects,
      ];
    },
    async headers() {
      return [
        {
          source: "/sw.js",
          headers: [
            { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
            { key: "Service-Worker-Allowed", value: "/" },
          ],
        },
        {
          source: "/manifest.json",
          headers: [
            { key: "Content-Type", value: "application/manifest+json; charset=utf-8" },
            { key: "Cache-Control", value: "public, max-age=86400" },
          ],
        },
      ];
    },
  };
}
