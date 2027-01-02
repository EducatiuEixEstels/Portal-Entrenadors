// Service worker: guarda l'app al mòbil perquè funcioni sense connexió.
const CACHE = 'elit-portal-entrenadors-v68';
const FITXERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './fb.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
// Notificacions (v9.1): el servidor envia {notification:{title,body}, data:{url}} per Firebase Cloud Messaging.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { notification: { body: e.data && e.data.text() } }; }
  const n = d.notification || {}, extra = d.data || {};
  const titol = n.title || extra.title || 'Portal d\'entrenadors';
  e.waitUntil(self.registration.showNotification(titol, { body: n.body || extra.body || '', icon: './icon-192.png', badge: './icon-192.png', tag: extra.tag || n.tag || undefined, data: { url: extra.url || './index.html' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) { if ('focus' in c) return c.focus(); } return self.clients.openWindow(url); }));
});
