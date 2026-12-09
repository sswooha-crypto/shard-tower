/**
 * sw.js — 《모루의 탑 : 달빛 대장간》 v9.3 Mobile PWA Service Worker
 * - Evicts all legacy shard-tower-* caches on activate so v7.7.0 users upgrade instantaneously!
 * - Network-First with `cache: 'no-cache'` for HTML / JS / manifest (bypasses GitHub Pages 10-min cache!)
 * - Cache-First with `image/*` / `audio/*` Content-Type guard for immutable art & WAV SFX
 */
const CACHE_NAME = 'moonlight-forge-v9201';

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const isDocOrCode =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.webmanifest');

  if (isDocOrCode) {
    event.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached && cached.ok) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type !== 'opaque') {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (ct.startsWith('image/') || ct.startsWith('audio/')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
        }
        return res;
      });
    })
  );
});
