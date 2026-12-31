const CACHE = 'ny-card-v12';
const ASSETS = [
    './index.html',
    './css/style.css',
    './js/main.js',
    './js/config.js',
    './js/view.js',
    './js/snow.js',
    './js/fireworks.js',
    './js/hearts.js',
    './js/sky.js',
    './js/ui.js',
    './js/decor.js',
    './manifest.webmanifest',
    './fonts/noto-armenian.woff2',
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;

    // всё — network-first с кэшем как офлайн-фолбэком:
    // обновления доезжают сами, без ручной очистки кэша
    e.respondWith(
        fetch(e.request)
            .then((res) => {
                if (res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE).then((c) => c.put(e.request, copy));
                }
                return res;
            })
            .catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
    );
});
