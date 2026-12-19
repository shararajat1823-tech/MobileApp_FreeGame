/* The Pages build replaces the release token with its commit SHA. */
'use strict';
const RELEASE = '__GAMEWEPLAY_RELEASE__';
const scope = new URL(self.registration.scope);
const prefix = 'gameweplay-pwa:' + scope.pathname + ':';
const cacheName = prefix + RELEASE;
const games = ['2048','brick-breaker','ludo','memory-match','minesweeper','number-puzzle',
  'reaction-test','snake','tap-challenge','tic-tac-toe'];
const files = [
  './', 'pwa.js', 'pwa.css', 'manifest.webmanifest', 'ludo-dice.wav', 'ninja.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png',
  ...games.map(game => game + '/')
];
const urls = files.map(file => new URL(file, scope).href);
const known = new Set(urls);
self.addEventListener('install', event => {
  // A complete release is prepared before activating. Existing game sessions are
  // allowed to finish; don't force reload or replace their assets mid-game.
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url,{cache:'reload'})))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name =>
      name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  url.search = '';
  url.hash = '';
  if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0,-'index.html'.length);
  if (!known.has(url.href)) return;
  // Only known public files are served from the complete release cache.
  // Analytics, external URLs, other paths, and any user data are untouched.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(url.href);
    return cached || fetch(req);
  })());
});
