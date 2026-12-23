/*
 * Game9K service worker.
 * 1. Offline: keeps Game9K's own games (/g/, about 300 KB) and /offline.html on
 *    the device, so a player without network still has something to play.
 *    Nothing else is cached: pages, the API and other sites' game frames always
 *    go to the network.
 * 2. Daily-challenge reminders (opt-in, see push-switch.tsx).
 * Change OFFLINE when a file in /g/ changes, so devices fetch it again.
 */
const OFFLINE = 'g9k-offline-v2';
const OFFLINE_FILES = [
    '/offline.html',
    '/g/shell.css',
    '/g/shell.js',
    '/g/g9k.js',
    '/g/memory-match.html',
    '/g/memory-match.js',
    '/g/covers/memory-match.png',
    '/g/mental-math.html',
    '/g/mental-math.js',
    '/g/mental-math-duo.js',
    '/g/fx.js',
    '/g/covers/mental-math.png',
    '/g/merge-2048.html',
    '/g/merge-2048.js',
    '/g/covers/merge-2048.png',
    '/g/quick-tap.html',
    '/g/quick-tap.js',
    '/g/covers/quick-tap.png',
];

function saveData() {
    const c = self.navigator && self.navigator.connection;
    return Boolean(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')));
}

self.addEventListener('install', (event) => {
    self.skipWaiting();
    // On a data-saving connection only the offline page is kept; the games are
    // stored the first time they are played (see fetch below).
    const files = saveData() ? ['/offline.html'] : OFFLINE_FILES;
    event.waitUntil(
        caches
            .open(OFFLINE)
            .then((cache) => cache.addAll(files))
            .catch(() => undefined) // offline play is a bonus: never block install
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        (async () => {
            const names = await caches.keys();
            await Promise.all(names.filter((n) => n.startsWith('g9k-offline-') && n !== OFFLINE).map((n) => caches.delete(n)));
            // Pages start loading while the worker wakes up, so having one costs no time.
            if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
            await self.clients.claim();
        })()
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (url.pathname.startsWith('/g/') || url.pathname === '/offline.html') {
        // Stale-while-revalidate: instant from the device, refreshed in the background.
        event.respondWith(
            caches.open(OFFLINE).then(async (cache) => {
                const kept = await cache.match(request, { ignoreSearch: true });
                const fresh = fetch(request)
                    .then((response) => {
                        if (response.ok) cache.put(request, response.clone());
                        return response;
                    })
                    .catch(() => undefined);
                if (kept) {
                    event.waitUntil(fresh);
                    return kept;
                }
                return (await fresh) || Response.error();
            })
        );
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            (async () => {
                try {
                    const preloaded = await event.preloadResponse;
                    if (preloaded) return preloaded;
                    return await fetch(request);
                } catch {
                    const page = await caches.match('/offline.html');
                    return page || Response.error();
                }
            })()
        );
    }
});

self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = {};
    }
    const title = data.title || 'Game9K';
    event.waitUntil(
        self.registration.showNotification(title, {
            body: data.body || '',
            icon: '/icon-512.png',
            badge: '/icon-512.png',
            tag: data.tag || 'game9k',
            data: { url: typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/' },
        })
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || '/';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
            for (const client of list) {
                if ('focus' in client) {
                    client.navigate(url);
                    return client.focus();
                }
            }
            return self.clients.openWindow(url);
        })
    );
});
