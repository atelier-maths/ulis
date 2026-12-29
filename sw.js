/* Mathulis : fonctionne hors connexion. Projet séparé de Racine : le nom de la réserve commence par « mathulis- », pour que les deux applications ne se gênent pas. La page est toujours demandée au réseau d'abord, donc une nouvelle version d'index.html arrive toute seule. */
const CACHE = 'mathulis-v2';
const PAGE = ['./', './manifest.webmanifest'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PAGE.map(u => c.add(u).catch(() => {})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('mathulis-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith('http') || r.cache === 'no-store') return; /* no-store : recherche de mise à jour, toujours au réseau */
  const page = r.mode === 'navigate', ici = r.url.startsWith(self.registration.scope);
  e.respondWith((async () => {
    const c = await caches.open(CACHE), cle = page ? './' : r;
    const garde = x => { if (x && (x.ok || x.type === 'opaque')) c.put(cle, x.clone()).catch(() => {}); return x; };
    if (page || ici) {
      try { return garde(await fetch(page ? r.url : r, { cache: 'no-cache' })); }
      catch (err) { return (await c.match(cle, { ignoreSearch: true })) || Response.error(); }
    }
    return (await c.match(r.url)) || garde(await fetch(r));
  })());
});
