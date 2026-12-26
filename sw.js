/* LIARHUNT — service worker: lets the game play offline in the browser.
   Pages, scripts and styles: network first, so a new version shows up straight away.
   Fonts, sounds and images: cache first, they never change. Other sites are left alone. */
var CACHE = "wl-v36";
var CORE = [
  "./", "index.html", "css/caseweek.css", "css/picdaily.css", "css/sections.css", "js/config.js", "js/api.js", "js/thread.js", "js/board.js", "js/sections.js", "js/snaphome.js", "js/picdaily.js",
  "js/sfx-map.js", "js/sfx.js", "js/stringfx.js", "js/scene3d.js", "js/sharecard.js", "assets/story/crown-job/room.webp",
  "assets/favicon.svg", "assets/icon-192.png", "assets/story/whiteout/logo-sm.webp",
  "assets/fonts/big-shoulders-display-latin-900-normal.woff2", "assets/fonts/instrument-sans-latin-400-normal.woff2", "assets/fonts/instrument-sans-latin-700-normal.woff2"
];

self.addEventListener("install", function (e) {
  // "reload" skips the browser's own cache, so a new version never stores a stale icon or script.
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.headers.has("range")) return; // streamed music asks for byte ranges: the browser handles those itself
  var key = url.origin + url.pathname; // one cache entry per file, whatever the ?query
  var media = /\.(woff2|mp3|png|svg|ico|webp|jpg)$/.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(function (c) {
    if (media) {
      return c.match(key).then(function (hit) {
        return hit || fetch(req).then(function (r) { if (r.status === 200) c.put(key, r.clone()); return r; });
      });
    }
    // "no-cache" asks the server whether the file changed, so a new release never mixes with old files.
    return fetch(req, req.mode === "navigate" ? undefined : { cache: "no-cache" }).then(function (r) { if (r.ok) c.put(key, r.clone()); return r; }).catch(function () {
      return c.match(key).then(function (hit) { return hit || (req.mode === "navigate" ? c.match(url.origin + url.pathname.replace(/[^/]*$/, "")) : undefined); });
    });
  }));
});

/* The Monday alert (D-019): worker/index.js sends an empty push every Monday when the new case opens.
   Empty, so there is nothing to decrypt; the words live here. Tapping it opens this week's case. */
self.addEventListener("push", function (e) {
  e.waitUntil(self.registration.showNotification("LiarHunt: today's picture is up", {
    body: "Five lies, two minutes, one red string.",
    icon: "assets/icon-192.png",
    badge: "assets/icon-192.png",
    tag: "liarhunt-monday",
    data: { url: "./?utm_source=push&utm_medium=web-push&utm_campaign=monday" }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].url.indexOf(self.registration.scope) === 0 && "focus" in list[i]) { list[i].navigate(url); return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
