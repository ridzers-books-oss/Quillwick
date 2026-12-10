// Minimal service worker: caches the site shell only. Book audio/video/images are never cached.
const CACHE = "quillwick-shell-v1";
const SHELL = ["./", "index.html", "join.html", "craft.html", "css/style.css",
  "js/theme.js", "js/books.js", "js/player.js", "js/join.js", "js/craft.js", "js/library.js", "js/captions.js",
  "assets/brand/logo-white.png", "assets/brand/logo-dark.png", "assets/brand/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/assets/books/")) return;
  // network first, fall back to cache when offline
  e.respondWith(fetch(r).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res;
  }).catch(() => caches.match(r)));
});
