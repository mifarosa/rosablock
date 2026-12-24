/**
 * Keeps the game playable offline. scripts/buildWeb.mjs fills in the two placeholders:
 * a version made from the files' contents, and the list of files the game needs.
 *
 * - Pages: from the network when there is one, so a new version shows up at once, else the cache.
 * - Everything else: from the cache. Built files are named after their contents, and a new version
 *   gets a new cache, so a cached copy is always right.
 */
const PREFIX = 'rosablock-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(fillCache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // Other games live on the same domain: only this game's own old caches are cleared.
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(page(request));
    // The browser (or another app on the domain) may have thrown files away: fetch them again.
    event.waitUntil(fillCache().catch(() => {}));
  } else {
    event.respondWith(file(request));
  }
});

/** Downloads the files that are not in the cache yet. */
async function fillCache() {
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const path of FILES) if (!(await cache.match(path))) missing.push(path);
  await cache.addAll(missing.map((path) => new Request(path, { cache: 'reload' })));
}

async function page(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(CACHE);
    return (
      (await cache.match(request, { ignoreSearch: true })) ??
      (await cache.match('./')) ??
      Response.error()
    );
  }
}

async function file(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request.url, { ignoreSearch: true });
  if (!cached) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') ?? '');
  return range ? partOf(cached, Number(range[1]), range[2]) : cached;
}

/** Safari asks for sounds in parts, and plays nothing when it gets the whole file instead. */
async function partOf(response, start, lastText) {
  const data = await response.arrayBuffer();
  const last = lastText === '' ? data.byteLength - 1 : Math.min(Number(lastText), data.byteLength - 1);
  if (start > last) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${data.byteLength}` },
    });
  }
  return new Response(data.slice(start, last + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
      'Content-Range': `bytes ${start}-${last}/${data.byteLength}`,
      'Content-Length': String(last + 1 - start),
      'Accept-Ranges': 'bytes',
    },
  });
}
