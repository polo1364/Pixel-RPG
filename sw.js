// 仙途行旅 PWA service worker。
// 連得上網時一律取最新版（不讓舊程式卡在快取）；離線時才退回曾經載入過的檔案。影音檔不進快取。
const CACHE = 'pixel-rpg-runtime-v1';
const SKIP = /\.(mp4|mp3|webm|ogg|wav)(\?|$)/i;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
    const request = event.request, url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range') || SKIP.test(url.pathname)) return;
    event.respondWith((async () => {
        try {
            const response = await fetch(request);
            if (response.ok && response.type === 'basic') { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {})); }
            return response;
        } catch (error) {
            const cached = await caches.match(request, {ignoreSearch: request.mode === 'navigate'});
            if (cached) return cached;
            throw error;
        }
    })());
});
