const SHELL_CACHE = 'mrrich-shell-v6';
const STATIC_CACHE = 'mrrich-static-v6';
const MAX_STATIC_ENTRIES = 100;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const rootUrl = new URL('/', self.location.origin).href;
    try { await cache.add(new Request(rootUrl, { cache: 'reload' })); } catch {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => ![SHELL_CACHE, STATIC_CACHE].includes(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function isCacheableStatic(url) {
  if (url.origin !== self.location.origin) return false;
  const path = url.pathname;
  return path.startsWith('/_next/static/') || path.startsWith('/chat-characters/') ||
    /^\/(icon-\d+\.png|favicon\.ico|manifest\.webmanifest)$/.test(path) ||
    /\.(?:png|jpe?g|webp|gif|svg|woff2?|ttf|otf)$/i.test(path);
}

async function trimCache(cache, limit) {
  const keys = await cache.keys();
  if (keys.length > limit) await Promise.all(keys.slice(0, keys.length - limit).map(key => cache.delete(key)));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || url.pathname.includes('/_next/data/')) return;

  if (request.mode === 'navigate') {
    // Network-first HTML prevents deployed app updates from being hidden behind
    // a permanently cached shell. Use the last saved page only when offline.
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const response = await fetch(new Request(request, { cache: 'no-store' }));
        if (response && response.ok && response.headers.get('content-type')?.includes('text/html')) {
          await cache.put(request, response.clone());
          await cache.put(new URL('/', self.location.origin).href, response.clone());
        }
        return response;
      } catch {
        const cached = await cache.match(request) || await cache.match(new URL('/', self.location.origin).href);
        return cached || Response.error();
      }
    })());
    return;
  }

  if (isCacheableStatic(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          await cache.put(request, response.clone());
          await trimCache(cache, MAX_STATIC_ENTRIES);
        }
        return response;
      } catch { return Response.error(); }
    })());
  }
});

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text() || 'You have a new message.' };
  }
  const title = payload.title || 'MR RICH CONNECT';
  const options = {
    body: payload.body || 'You received a new message.',
    icon: payload.icon || '/icon-192.png',
    badge: payload.badge || '/icon-192.png',
    tag: payload.tag || 'mrrich-message',
    data: { url: payload.url || '/?tab=Messages', conversation_id: payload.conversation_id || null }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/?tab=Messages', self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if (new URL(client.url).origin === self.location.origin) {
        await client.focus();
        if ('navigate' in client) await client.navigate(target.href);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target.href);
  })());
});
