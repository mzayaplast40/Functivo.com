const CACHE_VERSION = "functivo-v3";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const CORE_ASSETS = [
  "/manifest.json",
  "/icon.svg",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
  "/en",
  "/ar",
  "/en/calculators",
  "/ar/calculators",
  "/en/puzzles",
  "/ar/puzzles",
  "/en/games",
  "/ar/games",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: "no-cache" });
            if (res.ok) {
              await cache.put(url, res);
            }
          } catch {
            // Skip unavailable assets during install
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith(CACHE_VERSION))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isImmutableMedia(url) {
  return (
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/games/") ||
    url.pathname.startsWith("/puzzle-share/") ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff|woff2|ttf)$/i.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept Next.js dev HMR/internal endpoints
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;

  // API endpoints (e.g. live forex rates): network-first with cache fallback
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || Response.error()))
    );
    return;
  }

  // Next.js JS/CSS chunks: network-first so updated builds never mismatch SSR HTML,
  // with offline cache fallback when disconnected
  if (url.pathname.startsWith("/_next/static/") || /\.(?:js|css)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || Response.error()))
    );
    return;
  }

  // Truly immutable media, icons & fonts: cache-first, populate on miss
  if (isImmutableMedia(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // HTML navigations & calculator pages: network-first, fall back to cached page or home shell
  if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(request);
          if (exact) return exact;
          const byPath = await caches.match(url.pathname);
          if (byPath) return byPath;
          const seg = url.pathname.split("/").filter(Boolean)[0];
          const localeFallback = seg ? await caches.match(`/${seg}`) : null;
          if (localeFallback) return localeFallback;
          const rootFallback = (await caches.match("/")) || (await caches.match("/en"));
          if (rootFallback) return rootFallback;
          return new Response(
            "<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Functivo Offline</title></head><body style='font-family:system-ui,sans-serif;background:#08111a;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center'><div><h1 style='color:#fbbf24;margin-bottom:8px'>Functivo</h1><p>Offline mode — reconnect once to cache this page.</p></div></body></html>",
            { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        })
    );
    return;
  }
});
