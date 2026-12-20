// Keeps a copy of the game's files; the game itself refuses to start offline (see the launch check). Online, the newest upload always wins.
const CACHE = 'sudokrimental-v108', FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.endsWith('version.json')) return; // the launch check always asks the site itself
  const fresh = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; });
  const slow = new Promise((done) => setTimeout(done, 3000)); // a bad connection should not hold the game up
  e.respondWith(Promise.race([fresh, slow.then(() => caches.match(e.request, { ignoreSearch: true }))]).then((r) => r || fresh).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
