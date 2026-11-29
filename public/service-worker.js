const SHELL_CACHE = "hokkien-story-shell-v1";
const AUDIO_CACHE = "hokkien-story-audio-v1";
const basePath = new URL(self.registration.scope).pathname.slice(0, -1);
const offlinePage = basePath ? `${basePath}/offline/` : "/offline";
const SHELL_URLS = [`${basePath}/`, basePath ? `${basePath}/stories/` : "/stories", offlinePage];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)).catch(() => undefined));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith("hokkien-story-") && name !== SHELL_CACHE && name !== AUDIO_CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  if (request.destination === "audio") {
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO_CACHE);
      const saved = await cache.match(request.url);
      if (saved) return saved;
      try {
        return await fetch(request);
      } catch {
        return new Response("語音尚未快取，請連線後重新載入故事。", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }

  if (url.origin !== self.location.origin || !url.pathname.startsWith(`${basePath}/`)) return;
  const path = url.pathname.slice(basePath.length);
  if (path.startsWith("/api/") || path.startsWith("/auth/")) return;
  if (request.headers.has("RSC") || url.searchParams.has("_rsc")) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        const cached = await cache.match(request);
        return cached || new Response("這個畫面尚未載入過，請連線後開啟故事。", { status: 503 });
      }
    })());
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && !response.headers.has("set-cookie")) {
          const cache = await caches.open(SHELL_CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(request);
        return cached || await caches.match(offlinePage) || new Response("目前離線。請重新連線後載入故事。", { status: 503 });
      }
    })());
    return;
  }

  if (path.startsWith("/_next/static/")) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(SHELL_CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    })());
  }
});
