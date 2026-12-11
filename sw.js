const CACHE = "tireready-v10-offline-media";
const FILES = ["./assets/loosen_lug_nuts_before_lifting.webp", "./assets/mounting_a_spare_tire_by_hand.webp", "./assets/prevention.webp", "./assets/pressure.webp", "./assets/spare-types.webp", "./assets/causes.webp", "./", "./index.html", "./style.css", "./script.js", "./manifest.json", "./assets/bootstrap.bundle.min.js", "./assets/bootstrap.min.css", "./assets/diagram.svg", "./assets/hero.svg", "./assets/cover.svg", "./assets/home-icon.svg", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/logo.svg", "./assets/loosen.svg", "./assets/practice-icon.svg", "./assets/spare.svg", "./assets/tips-icon.svg", "./assets/tools-icon.svg", "./assets/tools.svg", "./assets/tutorial-icon.svg"];
const MEDIA = ['./assets/tutorial.mp4', './assets/safety.mp3'];
const OPTIONAL = ['./assets/wheel_tightening_pattern_guide.webp'];
async function cacheFull(cache, path) {
  // A fresh GET without a Range header must return the entire file.
  const url = new URL(path, self.registration.scope);
  const response = await fetch(url, {cache: 'reload'});
  if (response.status !== 200 || response.headers.has('Content-Range')) {
    throw new Error('Full file unavailable: ' + url);
  }
  await cache.put(url.href, response);
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})));
    const results = await Promise.allSettled([...MEDIA, ...OPTIONAL].map(path => cacheFull(cache, path)));
    results.forEach(result => { if (result.status === 'rejected') console.warn(result.reason); });
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('tireready-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

// Serve a single HTTP byte range from a complete offline media file.
async function offlineMedia(request, cached) {
  const range = request.headers.get('Range');
  if (!range) return cached;
  const blob = await cached.blob();
  const size = blob.size;
  const invalid = () => new Response(null, {status: 416, headers: {'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes'}});
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!match || (!match[1] && !match[2]) || !size) return invalid();
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return invalid();
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || start > end) return invalid();
  }
  const type = cached.headers.get('Content-Type') || (new URL(request.url).pathname.endsWith('.mp4') ? 'video/mp4' : 'audio/mpeg');
  return new Response(blob.slice(start, end + 1, type), {status: 206, headers: {
    'Content-Type': type,
    'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1),
    'Accept-Ranges': 'bytes'
  }});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const media = /\.(mp4|mp3)$/i.test(url.pathname);
    if (media) {
      // Let the web server handle streaming and range requests whenever online.
      try {
        const response = await fetch(request);
        if (response.ok || response.status === 416) {
          const key = url.origin + url.pathname;
          if (!(await cache.match(key))) {
            try {
              if (response.status === 200 && !response.headers.has('Content-Range')) await cache.put(key, response.clone());
              else await cacheFull(cache, key);
            } catch (error) { console.warn('Offline media download failed', error); }
          }
          return response;
        }
      } catch (error) { /* Fall back to the complete offline copy. */ }
      const cached = await cache.match(url.origin + url.pathname);
      return cached ? offlineMedia(request, cached) : new Response('Media unavailable offline', {status: 503});
    }
    if (request.mode === 'navigate') {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) { await cache.put(request, fresh.clone()); return fresh; }
      } catch (error) { /* Use cached page. */ }
    }
    const cached = await cache.match(request, {ignoreSearch: true});
    if (cached) return cached;
    try { return await fetch(request); }
    catch (error) {
      if (request.mode === 'navigate') return (await cache.match('./index.html')) || new Response('Offline', {status: 503});
      return new Response('Offline', {status: 503});
    }
  })());
});
