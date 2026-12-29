/* Service Worker Offline da Biblia Viva NVT (biblia-viva-v4.6.2-6872d103) */
const CACHE_NAME = "biblia-viva-v4.6.2-6872d103";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./app.css",
  "./app.js",
  "./data/becap.js",
  "./data/days.js",
  "./data/dev_extra.js",
  "./data/meta.js",
  "./data/nvt.js",
  "./fonts/Newsreader-Italic-Variable.ttf",
  "./fonts/Newsreader-Variable.ttf",
  "./fonts/SourceSans3-Italic-Variable.ttf",
  "./fonts/SourceSans3-Variable.ttf",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./img/era_01.jpg",
  "./img/era_02.jpg",
  "./img/era_03.jpg",
  "./img/era_04.jpg",
  "./img/era_05.jpg",
  "./img/era_06.jpg",
  "./img/era_07.jpg",
  "./img/era_08.jpg",
  "./img/era_09.jpg",
  "./img/era_10.jpg",
  "./piper_worker.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => {
        const stale = keys.filter((k) => k !== CACHE_NAME);
        return Promise.all(stale.map((k) => caches.delete(k))).then(() => stale.length > 0);
      })
      .then((hadOldCache) => self.clients.claim().then(() => hadOldCache))
      .then((hadOldCache) => {
        if (!hadOldCache) return;
        return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
          list.forEach((c) => c.postMessage({ type: "BIBLIA_UPDATED", version: CACHE_NAME }));
        });
      })
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCoreShell = req.mode === "navigate"
    || /\/(index\.html|app\.js|app\.css|piper_worker\.js)?$/.test(url.pathname);

  if (isCoreShell) {
    const cacheKey = req.mode === "navigate" ? "./index.html" : req;
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((resp) => {
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(cacheKey, clone)).catch(() => {});
          }
          return resp;
        })
        .catch(() => caches.match(cacheKey).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return resp;
      });
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const action = (event.notification.data && event.notification.data.action) || "read_full";
  const targetUrl = new URL("./index.html?action=" + encodeURIComponent(action), self.location.href).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.postMessage({ type: "BIBLIA_DEEP_LINK", action });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener("push", (event) => {
  let payload = { title: "Bíblia Viva · NVT", body: "Hora da sua leitura bíblica diária.", action: "read_full" };
  try {
    if (event.data) payload = Object.assign(payload, event.data.json());
  } catch (_) {}
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "./icons/icon-192.png",
      badge: "./icons/icon-192.png",
      tag: "biblia-viva-push",
      data: { action: payload.action || "read_full" },
    })
  );
});
