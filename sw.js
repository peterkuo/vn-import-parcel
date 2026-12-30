importScripts('./version.js');

const CACHE_PREFIX = 'vn-import-parcel-';
const CACHE = `${CACHE_PREFIX}${RELEASE}`;
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './version.js',
  './locales.js',
  './calc-kit.js',
  './calc-descriptor.js',
  './calc.js',
  './app.js',
  './site.js',
  './download.js',
  './versions.js',
  './manifest.webmanifest',
  './offline.html',
  './LICENSE',
  './icons/app-180.png',
  './icons/app-192.png',
  './icons/app-512.png'
];

// Reject install on addAll failure without calling skipWaiting().
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Scope cache cleanup strictly to this app's prefix so sibling apps on peterkuo.github.io are NEVER touched.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function isCacheComplete(cacheName) {
  try {
    const cache = await caches.open(cacheName);
    for (const asset of ASSETS) {
      const hit = await cache.match(asset);
      if (!hit) return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function primeCache(targetCacheName = CACHE) {
  try {
    const cache = await caches.open(targetCacheName);
    await cache.addAll(ASSETS);
    return true;
  } catch {
    return false;
  }
}

async function checkAndUpdate() {
  try {
    const res = await fetch('./version.js', { cache: 'no-store' });
    if (!res.ok) return null;
    const text = await res.text();
    const match = text.match(/RELEASE\s*=\s*'(v(\d+))'/);
    if (!match) return null;
    const remoteRelease = match[1];
    const remoteVer = Number(match[2]);
    if (remoteVer > Number(RELEASE.slice(1))) {
      // Write update assets to isolated target cache without mutating active CACHE or deleting on failure (race-safe).
      const nextCache = `${CACHE_PREFIX}${remoteRelease}`;
      const complete = await isCacheComplete(nextCache);
      if (!complete) {
        const primed = await primeCache(nextCache);
        if (!primed) return null;
      }
    }
    return remoteVer;
  } catch {
    return null;
  }
}

// Handle site.js update/priming messages (prime-installed, prime-browser, check-and-update, SKIP_WAITING).
self.addEventListener('message', event => {
  const port = event.ports && event.ports[0];
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'prime-installed' || event.data === 'prime-browser') {
    event.waitUntil(primeCache(CACHE).then(ok => { if (port) port.postMessage(ok); }));
    return;
  }
  if (event.data === 'check-and-update') {
    event.waitUntil(checkAndUpdate().then(ver => { if (port) port.postMessage(ver); }));
  }
});

// Scope fetch cache lookup strictly to this app's active CACHE bucket.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/offline.html') || url.pathname.endsWith('/version.js')) return;
  event.respondWith(
    caches.open(CACHE).then(c => c.match(event.request)).then(cached => cached || fetch(event.request))
  );
});
