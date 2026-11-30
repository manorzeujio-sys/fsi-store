// FSI Store offline support: the page is fetched fresh when online, the app shell is served from cache offline.
const CACHE = "fsi-store-0.2-mx2phfhq";
const ASSETS = ["./","./index.html","./manifest.webmanifest","./qrcode.js","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png","./fonts/cinzel-latin-600-normal.woff2","./fonts/cinzel-latin-700-normal.woff2","./fonts/plus-jakarta-sans-latin-400-normal.woff2","./fonts/plus-jakarta-sans-latin-500-normal.woff2","./fonts/plus-jakarta-sans-latin-600-normal.woff2","./fonts/plus-jakarta-sans-latin-700-normal.woff2","./fonts/plus-jakarta-sans-latin-800-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const keep = res => { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    e.respondWith(fetch(req).then(keep).catch(() => caches.match(req).then(m => m || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(m => m || fetch(req).then(keep)));
});
