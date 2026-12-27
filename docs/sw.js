// guarda o app para abrir sem internet. Com internet, busca a versão nova primeiro
const V = 'estante-1', F = ['./', 'index.html', 'cel.css', 'cel.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'fundos/praia.jpg', 'fundos/biblioteca.jpg', 'fundos/chuva.jpg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('estante-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(V), old = await c.match(e.request, { ignoreSearch: true }); if (old && /\.(jpg|png)$/.test(u.pathname)) return old; const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r.ok || !old ? r : old; }); if (!old) return net; net.catch(() => {}); return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 2500, old))]); })()); });
