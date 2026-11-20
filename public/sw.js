/* 银狮补给站 service worker：版本由 scripts/stamp-version.mjs 自动维护。 */
"use strict";

const CACHE_VERSION = "20261120-2";
const CACHE_NAME = `silver-box-${CACHE_VERSION}`;

/* PRECACHE-BEGIN（由 stamp-version.mjs 依据 index.html 自动重写） */
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/fonts/noto-sans-sc-ui.woff2",
  "./theme.css?v=20261120-2",
  "./styles.css?v=20261120-2",
  "./mobile-overrides.css?v=20261120-2",
  "./reward-thumbnails.js?v=20261120-2",
  "./reward-art.js?v=20261120-2",
  "./icons.js?v=20261120-2",
  "./pools.js?v=20261120-2",
  "./seasonal-pools.js?v=20261120-2",
  "./vehicle-stage-labels.js?v=20261120-2",
  "./vehicle-images.js?v=20261120-2",
  "./profile-images.js?v=20261120-2",
  "./collectible-images.js?v=20261120-2",
  "./collectible-local-presentations.js?v=20261120-2",
  "./official-reward-names.js?v=20261120-2",
  "./delivery-rules.js?v=20261120-2",
  "./reward-media-verified.js?v=20261120-2",
  "./reward-catalog.js?v=20261120-2",
  "./sample-statistics.js?v=20261120-2",
  "./probability-profiles.js?v=20261120-2",
  "./reward-runtime-policy.js?v=20261120-2",
  "./ui.js?v=20261120-2",
  "./client-sync.js?v=20261120-2",
  "./opening-transaction.js?v=20261120-2",
  "./app.js?v=20261120-2",
  "./assets/war-thunder-logo.svg",
  "./assets/app-icon-192.png",
  "./assets/app-icon-512.png",
  "./assets/app-icon-maskable-512.png"
];
/* PRECACHE-END */

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("silver-box-") && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // API 永远走网络，不缓存
  if (/^\/admin(?:\.html|\.js|\.css)?(?:\/|$)/.test(url.pathname)) return;
  if (url.pathname === "/service-status.js") return;

  if (request.mode === "navigate") {
    if (!["/", "/index.html"].includes(url.pathname)) return;
    // 页面导航：网络优先，离线回退到缓存的首页
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE_NAME);
        if (fresh.ok && fresh.headers.get("x-silver-box-service") !== "disabled" && fresh.headers.get("content-type")?.includes("text/html")) await cache.put("./index.html", fresh.clone());
        return fresh;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match("./index.html")) || (await cache.match("./")) || Response.error();
      }
    })());
    return;
  }

  // 静态资源：stale-while-revalidate
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: false });
    if (cached && (url.searchParams.has("v") || url.pathname.startsWith("/assets/thumbnails/"))) return cached;
    const network = fetch(request).then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    }).catch(() => undefined);
    if (cached) {
      event.waitUntil(network);
      return cached;
    }
    const fresh = await network;
    return fresh || Response.error();
  })());
});
