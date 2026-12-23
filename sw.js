// Uso senza rete: con la rete si carica sempre la versione più recente, senza rete la copia salvata.
const COPIA = 'atlante-cervello-1';
const FILE = [
  './',
  'img/icona-192.png',
  'img/icona-512.png',
  'img/icona-apple-180.png',
  'img/icona-maschera-512.png',
  'manifest.webmanifest',
  'css/stile.css',
  'data/corpo.js',
  'data/parti.js',
  'data/percorsi.js',
  'data/tavole-id.json',
  'data/tavole.json',
  'fonts/alegreya-latin-wght-italic.woff2',
  'fonts/alegreya-latin-wght-normal.woff2',
  'fonts/alegreya-sans-latin-400-italic.woff2',
  'fonts/alegreya-sans-latin-400-normal.woff2',
  'fonts/alegreya-sans-latin-500-normal.woff2',
  'fonts/alegreya-sans-latin-700-normal.woff2',
  'img/icona.svg',
  'img/tavola-coronale-ant-id.png',
  'img/tavola-coronale-ant.webp',
  'img/tavola-coronale-id.png',
  'img/tavola-coronale.webp',
  'img/tavola-inferiore-id.png',
  'img/tavola-inferiore.webp',
  'img/tavola-laterale-id.png',
  'img/tavola-laterale.webp',
  'img/tavola-limbico-id.png',
  'img/tavola-limbico.webp',
  'img/tavola-mediale-id.png',
  'img/tavola-mediale.webp',
  'img/tavola-nuclei-id.png',
  'img/tavola-nuclei.webp',
  'img/tavola-orizzontale-id.png',
  'img/tavola-orizzontale.webp',
  'img/tavola-superiore-id.png',
  'img/tavola-superiore.webp',
  'img/tavola-tronco-ant-id.png',
  'img/tavola-tronco-ant.webp',
  'img/tavola-tronco-post-id.png',
  'img/tavola-tronco-post.webp',
  'img/tavola-ventricoli-id.png',
  'img/tavola-ventricoli.webp',
  'index.html',
  'js/cervello.js',
  'js/corpo.js',
  'js/fonti.js',
  'js/main.js',
  'js/neuro.js',
  'js/neuro/casi.js',
  'js/neuro/memoria.js',
  'js/neuro/neurone.js',
  'js/neuro/omuncolo.js',
  'js/neuro/prove.js',
  'js/neuro/sinapsi.js',
  'js/neuro/sonno.js',
  'js/scena.js',
  'js/tavole.js',
  'js/util.js',
  'models/cervello.glb',
  'models/corpo.glb',
  'vendor/three/controls/OrbitControls.js',
  'vendor/three/environments/RoomEnvironment.js',
  'vendor/three/libs/meshopt_decoder.module.js',
  'vendor/three/loaders/GLTFLoader.js',
  'vendor/three/three.core.min.js',
  'vendor/three/three.module.min.js',
  'vendor/three/utils/BufferGeometryUtils.js',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIA).then(c => c.addAll(FILE)));
});

// Lo stesso dominio ospita altri siti: si cancellano solo le copie di questo.
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('atlante-cervello-') && k !== COPIA) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const { request: r } = e;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    try {
      const risposta = await fetch(r);
      if (risposta.status === 200) {
        const doppia = risposta.clone();
        e.waitUntil(caches.open(COPIA).then(c => c.put(r, doppia)).catch(() => {}));
      }
      return risposta;
    } catch (errore) {
      const c = await caches.open(COPIA);
      return await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && await c.match('./')) || Response.error();
    }
  })());
});
