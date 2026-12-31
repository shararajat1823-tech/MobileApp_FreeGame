/* The Pages build replaces the release token with its commit SHA. */
'use strict';
const RELEASE = '__GAMEWEPLAY_RELEASE__';
const BRAND_REVISION = '2';
const scope = new URL(self.registration.scope);
const prefix = 'gameweplay-pwa:' + scope.pathname + ':';
const cacheName = prefix + RELEASE;
const games = ['2048','arrow-escape','brick-breaker','chess','ludo','memory-match','minesweeper','number-puzzle',
  'reaction-test','snake','snakes-and-ladders','tap-challenge','tic-tac-toe','velocity-x'];
const manifestURL = new URL('manifest.webmanifest', scope).href;
const icons = ['icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png',
  'icons/apple-touch-icon.png','icons/favicon.png'];
const files = [
  './', 'arcade.js', 'arcade.css', 'banner.webp', 'banner-snakes.webp', 'banner-arrows.webp', 'covers.webp', 'chess-rules.js', 'chess-cover.webp', 'chess-card.webp', 'chess-pieces.webp', 'chess-players.webp', 'chess-hall.webp', 'chess-crown.webp', 'pwa.js', 'pwa.css', 'nunito-latin.woff2', 'nunito-latin-800.woff2', 'nunito-latin-900.woff2', 'friends.js', 'firebase-peer.js', 'voice.js', 'manifest.webmanifest', 'ludo-dice.wav', 'ninja.png', 'snakes-and-ladders.png',
  'velocity.webp', 'chess-avatars.webp', 'chess-aurora.webp', 'chess-knights.webp', 'chess-stats.webp', 'climb-setup.webp', 'climb-snakes.webp', 'climb-podium.webp', 'friends-gallery.webp',
  ...icons.map(file => file + '?v=' + BRAND_REVISION), ...games.map(game => game + '/')
];
const urls = files.map(file => new URL(file, scope).href);
const known = new Map(urls.map(href => {
  const canonical = new URL(href);
  canonical.search = '';
  return [canonical.href, href];
}));
const iconURLs = new Set(icons.map(file => new URL(file, scope).href));
self.addEventListener('install', event => {
  // Download the complete release first, then activate promptly even if an old
  // game window remains open. No page is forcibly reloaded by the worker.
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(urls.map(url => new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
// A fully installed worker can be prompted again if activation stalls.
self.addEventListener('message', event => {
  if (event.data?.type === 'GWP_ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name =>
      name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
// A failed or stalled cache lookup must not block an online launch.
async function readCache(url) {
  let timer;
  try {
    const lookup = caches.open(cacheName).then(cache => cache.match(url));
    return await Promise.race([lookup, new Promise(resolve => { timer = setTimeout(resolve, 1800); })]);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

async function loadPage(req) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(req, {signal:controller.signal});
    if (response.ok) return response;
  } catch {
    // The page itself cannot render a retry button if navigation failed.
  } finally {
    clearTimeout(timer);
  }
  return new Response(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>GameWePlay</title><style>body{background:#101024;color:white;text-align:center;font:16px system-ui;margin:30vh 16px}
    button{background:#7852ec;color:white;padding:14px 36px;border:0;border-radius:14px;font:bold 16px system-ui}</style>
    <h1>GameWePlay</h1><p>Games couldn’t load. Check your connection and try again.</p>
    <button onclick="location.reload()">Retry</button></html>`,
    {status:503, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const requestedRevision = url.searchParams.get('v');
  url.search = '';
  url.hash = '';
  if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0,-'index.html'.length);
  // Load the 3D engine on demand. Subsequent races work offline.
  if (['three-160.min.js','velocity-glb.js','vx-vela.js','vx-horizon.webp','vx-forest.webp',
    'vx-stands.js','vx-quay-credits.txt','vx-quay-district.js','vx-quay-drive.js','vx-quay-frame.js',
    'vx-quay-desert.js','vx-quay-night.js','vx-quay-rain.js','vx-quay-snow.js',
    'vx-quay-light.js','vx-quay-loaders.js','vx-quay-suit.js','vx-quay-sky.webp',
    'vx-quay-tarmac-arm.webp','vx-quay-tarmac-base.webp','vx-quay-tarmac-normal.webp',
    'vx-quay-wall-arm.webp','vx-quay-wall-base.webp','vx-quay-wall-normal.webp'
  ].some(asset => url.href === new URL(asset, scope).href)) {
    // An open tab from the preceding release can request the old model
    // after activation. Keep it separate from the current pack.
    if (/\/(velocity-glb|vx-vela|vx-quay-frame|vx-quay-drive)\.js$/.test(url.pathname) && /^[a-f0-9]{12}$/.test(requestedRevision)) {
      url.searchParams.set('v', requestedRevision);
    }
    event.respondWith((async () => {
      const cached = await readCache(url.href);
      if (cached) return cached;
      const response = await fetch(req);
      if (response.ok) {
        try { await (await caches.open(cacheName)).put(url.href, response.clone()); } catch {}
      }
      return response;
    })());
    return;
  }
  const cachedURL = known.get(url.href);
  if (!cachedURL) return;
  // Manifest refreshes and requests for a different icon revision are allowed
  // to reach the network even while an older app shell remains active. Cache
  // only the complete precached release, never private/user or external data.
  event.respondWith((async () => {
    const cached = await readCache(cachedURL);
    if (url.href === manifestURL ||
        (iconURLs.has(url.href) && requestedRevision !== null && requestedRevision !== BRAND_REVISION)) {
      try {
        const fresh = await fetch(req,{cache:'no-cache'});
        if (fresh.ok || !cached) return fresh;
      } catch (error) {
        if (!cached) throw error;
      }
    }
    return cached || (req.mode === 'navigate' ? loadPage(req) : fetch(req));
  })());
});
