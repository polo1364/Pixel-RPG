// 仙途行旅 PWA service worker。
// 有 ?v= 版本號的檔案內容固定，直接用手機裡存好的，不必每次開啟都逐一問網路；改檔案時一定要換 index.html 的版本號。
// 圖片與字型先用存好的，背景再更新。首頁與其他檔案一律先取最新版，離線才退回存好的。影音檔不進快取。
const CACHE = 'pixel-rpg-runtime-v2';
const SKIP = /\.(mp4|mp3|webm|ogg|wav)(\?|$)/i, IMAGE = /\.(png|webp|jpe?g|gif|svg|woff2?)$/i;
const FIXED_HOSTS = ['cdn.jsdelivr.net', 'fonts.gstatic.com'], STYLE_HOST = 'fonts.googleapis.com';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
})()));
function strategy(request, url) {
    if (request.method !== 'GET' || request.headers.has('range') || SKIP.test(url.pathname)) return null;
    if (url.origin !== self.location.origin) return FIXED_HOSTS.includes(url.hostname) ? 'fixed' : url.hostname === STYLE_HOST ? 'refresh' : null;
    if (request.mode === 'navigate') return 'network';
    if (url.searchParams.has('v')) return 'fixed';
    return IMAGE.test(url.pathname) ? 'refresh' : 'network';
}
async function download(request, url, event) {
    // 外部字型與動畫函式庫用 CORS 取得，才能確認下載成功再存。
    const response = await fetch(url.origin === self.location.origin ? request : new Request(request.url, {mode: 'cors', credentials: 'omit'}));
    if (response.status === 200 && response.type !== 'opaque') {
        const copy = response.clone();
        event.waitUntil((async () => {
            const cache = await caches.open(CACHE);
            await cache.put(request, copy);
            // 新版存好後，才清掉同一個檔案的舊版本。
            if (url.searchParams.has('v')) for (const old of await cache.keys(request, {ignoreSearch: true})) if (old.url !== request.url) await cache.delete(old);
        })().catch(() => {}));
    }
    return response;
}
self.addEventListener('fetch', event => {
    const request = event.request, url = new URL(request.url), mode = strategy(request, url);
    if (!mode) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if (mode !== 'network') {
            const saved = await cache.match(request);
            if (saved) {
                if (mode === 'refresh') event.waitUntil(download(request, url, event).catch(() => {}));
                return saved;
            }
        }
        try { return await download(request, url, event); }
        catch (error) {
            const saved = await cache.match(request, {ignoreSearch: url.origin === self.location.origin});
            if (saved) return saved;
            throw error;
        }
    })());
});
