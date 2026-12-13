/* Offline shell for the free edition.

   The whole app is a handful of static files: nineteen pages, the modules they
   import and one stylesheet. On install it copies them into the browser's cache,
   so opening the app from the home screen with no connection still shows the
   sky instead of the browser's error page. Nothing is ever sent anywhere; this
   only reads the same files the page already downloads.

   Pages and code are fetched network-first, so a new deploy is shown the first
   time the app is opened with a connection; the cached copy is only used when
   the network fails. Images and fonts still come from the cache first, since
   they change rarely and cost the most to download. */

importScripts("/sw-manifest.js");

/* The cache name deliberately does not change with the build stamp. It used to,
   which meant every deploy made every visitor's browser download all the pages
   and modules again — and the install forced each fetch past the browser cache,
   so a busy day of deploys alone could exhaust a hosting allowance. Installing
   now only fills gaps: a file already kept is left alone, and anything that has
   changed is picked up the way it always is, through the fetch handlers below
   (pages network-first, the modules refreshed in the background). */
const CACHE = "shiftedmind-offline-v1";
const PRECACHE = (self.__PRECACHE || []).slice();

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const kept = new Set((await cache.keys()).map((request) => new URL(request.url).pathname));
      /* One missing file must not stop the rest from being kept. */
      await Promise.all(
        PRECACHE.filter((url) => !kept.has(url)).map(async (url) => {
          try {
            const response = await fetch(url);
            if (response && response.ok) await cache.put(url, response.clone());
          } catch {
            /* try again next time the app is opened online */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
      await self.clients.claim();
    })()
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    /* no-cache still sends the ETag the browser already holds: a file that did
       not change comes back as a tiny 304 instead of downloading again, and a
       file that did change is the new one, not a copy the browser kept for five
       minutes. Without it a deploy could sit unseen behind the HTTP cache. */
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh && fresh.ok) await cache.put(request, fresh.clone());
    return fresh;
  } catch {
    /* The app writes its links without a trailing slash ("/studio") while the
       precache keeps the folders ("/studio/"). Try both spellings, so a room
       nobody opened while online still opens offline instead of falling back
       to the sky. */
    const bare = new URL(request.url).pathname.replace(/\/+$/, "");
    const candidates = [request];
    if (bare) candidates.push(bare + "/", bare);
    for (const candidate of candidates) {
      const hit = await cache.match(candidate, { ignoreSearch: true });
      if (hit) return hit;
    }
    /* An address that was never saved still opens the sky rather than an
       error page; the sky is the room that always makes sense to land on. */
    const shell = await cache.match("/", { ignoreSearch: true });
    if (shell) return shell;
    return new Response("<h1>Offline</h1>", { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
  }
}

/* Code (the pages' modules, the stylesheet, the offline manifest) is checked
   with the network on every open, so a new deploy is what you see the first
   time — no second open needed. Offline it falls back to the copy kept from
   the last time it worked. */
async function networkFirstCode(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh && fresh.ok) await cache.put(request, fresh.clone());
    return fresh;
  } catch {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    return new Response("", { status: 504, headers: { "content-type": "text/javascript" } });
  }
}

function refreshAsset(request) {
  return caches.open(CACHE)
    .then((cache) => fetch(request).then(async (response) => {
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    }))
    .catch(() => null);
}

async function cacheFirst(request, refresh) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const fresh = await refresh;
  if (fresh) return fresh;
  return new Response("", { status: 504 });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }
  /* Films are left to the browser. A video asks for pieces of the file with a
     Range header, and the Cache API cannot store a part: the save throws, the
     answer never reaches the player, and the film stays blank. The browser's
     own media cache handles these far better than this worker can. */
  if (/\.(mp4|webm|m4a|mp3|ogg|wav)$/i.test(url.pathname)) return;
  if (url.pathname.startsWith("/sky/") || /\.(css|js|json|webmanifest)$/i.test(url.pathname)) {
    event.respondWith(networkFirstCode(request));
    return;
  }
  if (/\.(svg|png|jpe?g|woff2?)$/i.test(url.pathname)) {
    /* Register the lifetime extension synchronously, before any awaited work. */
    const refresh = refreshAsset(request);
    event.waitUntil(refresh);
    event.respondWith(cacheFirst(request, refresh));
  }
});
