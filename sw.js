/* Mode hors connexion. La page est toujours cherchée en ligne d'abord : une nouvelle version arrive donc toute seule. */
const CACHE = 'atelier-calcul-1', FICHIERS = ['./', 'manifest.webmanifest', 'confidentialite.html', 'icone-192.png', 'icone-512.png', 'icone-pleine-512.png', 'icone-apple-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('atelier-calcul-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const cle = u.pathname.endsWith('/index.html') ? './' : u.origin + u.pathname;
  const reseau = fetch(e.request.mode === 'navigate' ? u.href.split('#')[0] : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) { const c = await caches.open(CACHE); await c.put(cle, r.clone()); } return r; });
  e.waitUntil(reseau.catch(() => {}));
  const attente = new Promise(ok => setTimeout(ok, 4000)).then(() => caches.match(cle)).then(r => r || reseau);
  e.respondWith(Promise.race([reseau, attente]).catch(async () => await caches.match(cle) || Response.error()));
});
