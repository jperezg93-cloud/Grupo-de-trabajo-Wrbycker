/* Offline app shell v23. Scoped to this installed PWA location.
 * Never cache personal content; only static files checked into the repository.
 */
"use strict";
const SCOPE = self.registration.scope;
const SCOPE_KEY = new URL(SCOPE).pathname.replace(/[^a-z0-9]/gi, "-");
const PREFIX = "wrbycker-control-" + SCOPE_KEY + "-";
const CACHE = PREFIX + "v23";
// The stable launch URL and the older /docs/app/ installation use the same files.
const files = self.wrbyckerFiles || "./";
const asset = (name) => new URL(name, SCOPE).href;
const CORE = ["index.html", "manifest.webmanifest", files + "app.css?v=23", files + "logic.js", files + "../brand/wrbycker.jpg", files + "app.js?v=23"];
const OPTIONAL = ["wb-icon-192-v2.png", "wb-icon-512-v2.png", "../favicon.svg",
  "../../assets/cover-control-center.png", "../../assets/wrbycker-signature-card.png"]
  .map((name) => files + name);
const STATIC = new Set([...CORE, ...OPTIONAL].map(asset));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // The complete app shell must be saved before the worker activates.
    await cache.addAll(CORE.map((name) => new Request(asset(name), { cache: "reload" })));
    // Reject a stale document during rollout rather than activating an incompatible shell.
    const page = await cache.match(asset("index.html"));
    const html = await page.text();
    if (!html.includes('app.js?v=23"') || !html.includes('app.css?v=23"')) {
      await caches.delete(CACHE);
      throw new Error("Control Center shell is out of date");
    }
    // Missing icon/favicons must not break offline installation.
    await Promise.allSettled(OPTIONAL.map((name) => cache.add(asset(name))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) =>
      (name.startsWith(PREFIX) && name !== CACHE) ||
      name === "wrbycker-control-v1"
    ).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (url.pathname !== new URL(SCOPE).pathname && url.pathname !== new URL(asset("index.html")).pathname) return;
    event.respondWith((async () => {
      // Prefer fresh app HTML online; preserve the cached shell for offline use.
      const cache = await caches.open(CACHE);
      try {
        const fresh = await fetch(request);
        if (fresh.ok && fresh.type === "basic") {
          await cache.put(asset("index.html"), fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (_) { /* Offline: fall back to the saved app shell. */ }
      const shell = await cache.match(asset("index.html"));
      if (shell) return shell;
      return fetch(request);
    })());
    return;
  }

  // Serve only this installation's enumerated resources, including the shared logo.
  if (!STATIC.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
