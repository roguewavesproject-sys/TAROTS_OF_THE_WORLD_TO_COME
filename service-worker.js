const CACHE_NAME = "tarocchi-mondo-v1-14-astri";

const CORE = [
  "./ambient-player.js",
  "./cornice.css",
  "./assets/cornice.svg",
  "./assets/cornice-bottom.svg",
  "./",
  "./index.html",
  "./mazzo.html",
  "./progetto.html",
  "./grazie.html",
  "./assets/rogue-waves.jpg",
  "./deck.json",
  "./deck.en.json",
  "./rw-i18n.js",
  "./language.css",
  "./manifest.webmanifest",
  "./assets/dorso_tarocchi.jpg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

async function cacheIfAvailable(cache, url) {
  try {
    const response = await fetch(url);
    if (response.ok) await cache.put(url, response.clone());
  } catch (_) {}
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE.map(url => new Request(url, { cache: "reload" })));

    await cacheIfAvailable(cache, "./assets/ambient.mp3");
    await cacheIfAvailable(cache, "./deck.minor.json");
    try {
      const response = await cache.match("./deck.minor.json");
      if (response) {
        const data = await response.json();
        await Promise.allSettled((data.cards || [])
          .filter(card => (card.published === true || card.image_ready === true) && card.image)
          .map(card => cacheIfAvailable(cache, "./" + card.image.replace(/^\.\//, ""))));
      }
    } catch (_) {}

    try {
      const deckResponse = await fetch("./deck.json");
      if (deckResponse.ok) {
        const deck = await deckResponse.json();
        await Promise.allSettled(
          (deck.cards || [])
            .map(card => card.image)
            .filter(Boolean)
            .map(url => cacheIfAvailable(cache, "./" + url.replace(/^\.\//, "")))
        );
      }
    } catch (_) {}
  })());

  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // L'audio e le richieste Range vengono gestiti direttamente dal browser.
  if (url.pathname.endsWith("/assets/ambient.mp3") || event.request.headers.has("range")) {
    return;
  }

  const isAppData =
    event.request.mode === "navigate" ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/mazzo.html") ||
    url.pathname.endsWith("/progetto.html") ||
    url.pathname.endsWith("/grazie.html") ||
    url.pathname.endsWith("/deck.json") ||
    url.pathname.endsWith("/deck.en.json") ||
    url.pathname.endsWith("/deck.minor.json") ||
    url.pathname.endsWith("/rw-i18n.js") ||
    url.pathname.endsWith("/language.css") ||
    url.pathname.endsWith("/cornice.css");

  if (isAppData) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(event.request, { cache: "no-store" });
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(event.request, fresh.clone());
        }
        if (!fresh.ok && (url.pathname.endsWith("/language.css") || url.pathname.endsWith("/cornice.css") || url.pathname.endsWith("/deck.minor.json"))) {
          return (await caches.match(event.request)) || fresh;
        }
        return fresh;
      } catch (_) {
        return (
          (await caches.match(event.request)) ||
          (event.request.mode === "navigate"
            ? (url.pathname.endsWith("/grazie.html") ? await caches.match("./grazie.html") : url.pathname.endsWith("/progetto.html") ? await caches.match("./progetto.html") : url.pathname.endsWith("/mazzo.html") ? await caches.match("./mazzo.html") : (await caches.match("./index.html")) || (await caches.match("./"))) || Response.error()
            : Response.error())
        );
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch (_) {
      return Response.error();
    }
  })());
});
