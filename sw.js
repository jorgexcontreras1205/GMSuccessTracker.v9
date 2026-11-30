/* GM Success Tracker service worker: makes the app open offline.
   Whenever you push changes, bump VERSION so installed apps pick up the new files.
   When you add a module, add its file to FILES too (for example './g3-m2.js'). */
var VERSION = 'gmst-v10.0';
var FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './base.css',
  './app.css',
  './catalog.js',
  './g8-m1.js',
  './i18n.js',
  './core.js',
  './ui.js',
  './roles.js',
  './main.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Network first, so updates show up right away; the saved copy is used when offline.
   Module files that weren't listed above are saved the first time someone opens them. */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req.mode === 'navigate' ? './index.html' : req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req.mode === 'navigate' ? './index.html' : req, { ignoreSearch: true });
    })
  );
});
