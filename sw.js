// Mở ngay bản đã lưu, đồng thời tải ngầm bản mới trên GitHub. Mất mạng vẫn mở được.
const C = 'so-dau-tu-web-1', ROOT = self.registration.scope;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(new Request(ROOT, { cache: 'reload' })))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
const tell = async () => { await new Promise(r => setTimeout(r, 2500)); for (const c of await clients.matchAll({ type: 'window' })) c.postMessage('ban-moi'); };
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith(ROOT) || e.request.destination === 'manifest') return; const nav = e.request.mode === 'navigate', key = nav ? ROOT : u;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key), was = old && nav ? await old.clone().text() : null;
    const net = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) { const fresh = was === null ? null : await r.clone().text(); await c.put(key, r.clone()); if (fresh !== null && fresh !== was) await tell(); } return r; });
    if (old) { e.waitUntil(net.catch(() => {})); return old; } return net;
  })());
});
