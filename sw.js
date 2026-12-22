// Guarda la app en el móvil para poder jugar sin internet.
// Con conexión se usa siempre la versión más nueva; sin conexión, la guardada.
const CACHE = 'sudoku-v2';
const ARCHIVOS = ['./', 'sudokus.js', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(claves => Promise.all(claves.filter(k => k.startsWith('sudoku-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(respuesta => {
      if (respuesta.ok || respuesta.type === 'opaque') {
        const copia = respuesta.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
      }
      return respuesta;
    }).catch(async () => (await caches.match(e.request))
      || (e.request.mode === 'navigate' && await caches.match('./'))
      || Response.error())
  );
});
