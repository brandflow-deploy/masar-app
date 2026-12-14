/* Masar service worker: app shell offline + self update */
var V = 'masar-v11';
var SHELL = [
  './',
  './index.html',
  './cloud.js',
  './pwa.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/images.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(V).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === V ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && e.data.type === 'VERSION') {
    if (e.source) e.source.postMessage({ type: 'VERSION', version: V });
  }
});

function fromCache(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || caches.match(req);
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // supabase and fonts go straight to the network

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(V).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || caches.match('./');
        });
      })
    );
    return;
  }

  e.respondWith(
    fromCache(req).then(function (hit) {
      if (hit) {
        fetch(req).then(function (res) {
          if (res && res.ok) caches.open(V).then(function (c) { c.put(req, res.clone()); });
        }).catch(function () {});
        return hit;
      }
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(V).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});


/* real Web Push: fires even when the app is closed, once a server sends with VAPID keys */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'مسار';
  e.waitUntil(
    self.registration.showNotification(title, {
      body: d.body || '',
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: 'masar-' + (d.taskId || 'push'),
      renotify: true,
      vibrate: [90, 60, 90],
      lang: d.lang || 'ar',
      data: { taskId: d.taskId || '', url: d.url || '' }
    })
  );
});
/* task reminders: tap the notification to open that task in the app */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = (e.notification && e.notification.data) || {};
  var tid = d.taskId || '';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url && c.url.indexOf(self.location.origin) === 0 && c.focus) {
          return c.focus().then(function (cl) {
            if (tid && cl && cl.postMessage) cl.postMessage({ type: 'openTask', id: tid });
            return cl;
          });
        }
      }
      var url = './' + (tid ? '?task=' + encodeURIComponent(tid) : '');
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
