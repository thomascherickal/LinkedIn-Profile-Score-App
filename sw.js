/* Offline support for LinkedIn Authority & Identity Suite: the app shell is cached on install, pages load network-first, assets stale-while-revalidate. */
const CACHE = 'linkedin-suite-v1';
const SHELL = ["./", "index.html", "manifest.webmanifest", "pwa-register.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "styles.css", "expert_system.js", "roles_db.txt"];
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com', 'unpkg.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

/** Fresh page when online; the cached page, or the cached app shell, when offline. */
async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (await cache.match('./index.html')) || Response.error();
  }
}

/** Cached copy at once, refreshed in the background for next time. */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then(async (response) => {
      if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || fresh;
}

/** Only same-origin files and well-known static CDNs are cached; API calls always go to the network. */
function strategyFor(request, origin) {
  if (request.method !== 'GET') return null;
  if (request.mode === 'navigate') return networkFirst;
  const url = new URL(request.url);
  return url.origin === origin || STATIC_HOSTS.includes(url.hostname) ? staleWhileRevalidate : null;
}

self.addEventListener('fetch', (event) => {
  const strategy = strategyFor(event.request, self.location.origin);
  if (strategy) event.respondWith(strategy(event.request));
});
