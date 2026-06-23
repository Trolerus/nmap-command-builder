const CACHE = 'ncb-v1';
const CORE = ['./index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(e.request);
      const fetchReq = fetch(e.request).then(resp => {
        if (resp && resp.status === 200) cache.put(e.request, resp.clone());
        return resp;
      }).catch(() => null);
      // Navigation: network-first so index.html stays fresh
      if (e.request.mode === 'navigate') {
        const fresh = await fetchReq;
        return fresh || cached || cache.match('./index.html');
      }
      // Assets: cache-first, update in background
      if (cached) { fetchReq; return cached; }
      return (await fetchReq) || cached;
    })
  );
});
