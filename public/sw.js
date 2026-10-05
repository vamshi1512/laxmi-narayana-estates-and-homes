// Cache only the generic offline screen. Never cache admin, API, property or customer data.
const OFFLINE_CACHE = 'lne-offline-v1';
self.addEventListener('install', event => event.waitUntil(caches.open(OFFLINE_CACHE).then(cache=>cache.add('/offline.html')).then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
 const url = new URL(event.request.url);
 if(event.request.mode !== 'navigate' || url.origin !== self.location.origin || url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) return;
 event.respondWith(fetch(event.request).catch(async () => (await caches.match('/offline.html')) || new Response('Reconnect to view current properties.',{headers:{'Content-Type':'text/plain'}})));
});
