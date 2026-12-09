const CACHE = 'learning-island-v2.9-practice-charms';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./catalog.json",
  "./profile/midterm-weakness.json",
  "./shell/style.css",
  "./shell/island.png",
  "./shell/art.js",
  "./shell/language-review.js",
  "./shell/play.js",
  "./shell/review-registry.js",
  "./shell/shell.js",
  "./shell/store.js",
  "./shell/wardrobe.js",
  "./shell/wrong-log.js",
  "./cards/chinese-reading-detective/index.js",
  "./cards/chinese-reading-detective/reports.js",
  "./cards/chinese-reading-detective/review.js",
  "./cards/chinese-sunflower-press/editor.js",
  "./cards/chinese-sunflower-press/index.js",
  "./cards/chinese-sunflower-press/review.js",
  "./cards/chinese-sunflower-press/wordbank.js",
  "./cards/english-clue-shop/bookshelf.js",
  "./cards/english-clue-shop/mailbox.js",
  "./cards/english-clue-shop/scene-art.js",
  "./cards/english-clue-shop/index.js",
  "./cards/english-clue-shop/reader.js",
  "./cards/english-clue-shop/review.js",
  "./cards/english-clue-shop/scene-reviews.js",
  "./cards/english-clue-shop/scenes.js",
  "./cards/math-vertical-rocket/free.js",
  "./cards/math-vertical-rocket/index.js",
  "./cards/math-vertical-rocket/problems.js",
  "./cards/math-word-detective/index.js",
  "./cards/math-word-detective/problems.js",
  "./cards/math-word-detective/review.js",
  "./cards/math-word-detective/workbench.js",
  "./shell/portraits/garden-0.webp",
  "./shell/portraits/garden-1.webp",
  "./shell/portraits/garden-2.webp",
  "./shell/portraits/garden-3.webp",
  "./shell/portraits/hair-1.webp",
  "./shell/portraits/hair-2.webp",
  "./shell/portraits/hair-3.webp",
  "./shell/portraits/hair-4.webp",
  "./shell/portraits/hair-5.webp",
  "./shell/portraits/charm-1.webp",
  "./shell/portraits/charm-2.webp",
  "./shell/portraits/charm-3.webp",
  "./shell/portraits/haori-0.webp",
  "./shell/portraits/haori-1.webp",
  "./shell/portraits/haori-2.webp",
  "./shell/portraits/haori-3.webp",
  "./shell/portraits/pet-1.webp",
  "./shell/portraits/pet-2.webp",
  "./shell/portraits/pet-3.webp"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map(path => new Request(path, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('learning-island-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(event.request, { ignoreSearch: true });
        if (hit) return hit;
        if (event.request.mode === 'navigate') {
          const home = await cache.match('./index.html');
          if (home) return home;
        }
        return Response.error();
      })
  );
});
