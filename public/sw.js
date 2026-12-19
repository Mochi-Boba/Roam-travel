const MEDIA_CACHE = 'roam-media-v4'
const ASSETS_CACHE = 'roam-assets-v1'
const TILE_CACHE = 'roam-tiles-v2'
const SHELL_CACHE = 'roam-shell-v1'
const KEEP_CACHES = new Set([MEDIA_CACHE, ASSETS_CACHE, TILE_CACHE, SHELL_CACHE])
const MAX_MEDIA_ENTRIES = 1200
const MAX_ASSETS_ENTRIES = 80
const MAX_TILE_ENTRIES = 250
const TRIM_EVERY_N_WRITES = 20

const writeCounts = new Map()

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys.filter((k) => !KEEP_CACHES.has(k)).map((k) => caches.delete(k))
      )
      await self.clients.claim()
    })()
  )
})

async function storeAndMaybeTrim(cache, request, responseClone, cacheName, maxEntries) {
  try {
    await cache.put(request, responseClone)
    if (!maxEntries) return

    const nextCount = (writeCounts.get(cacheName) || 0) + 1
    writeCounts.set(cacheName, nextCount)
    if (nextCount % TRIM_EVERY_N_WRITES !== 0) return

    const keys = await cache.keys()
    if (keys.length > maxEntries) {
      const excess = keys.length - maxEntries
      await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)))
    }
  } catch {
    // Ignore cache storage quota or transient write errors
  }
}

async function cacheFirst(event, request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached

  const response = await fetch(request)
  if (response && (response.ok || response.type === 'opaque')) {
    const clone = response.clone()
    event.waitUntil(storeAndMaybeTrim(cache, request, clone, cacheName, maxEntries))
  }
  return response
}

async function staleWhileRevalidate(event, request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        event.waitUntil(
          storeAndMaybeTrim(cache, request, response.clone(), cacheName, maxEntries)
        )
      }
      return response
    })
    .catch(() => cached)

  if (cached) {
    event.waitUntil(networkPromise)
    return cached
  }
  return networkPromise
}

async function networkFirstShell(request) {
  const cache = await caches.open(SHELL_CACHE)
  try {
    const response = await fetch(request)
    if (response && response.ok) {
      await cache.put(request, response.clone())
    }
    return response
  } catch {
    const cached = await cache.match(request)
    if (cached) return cached
    throw new Error('Offline and no cached shell available')
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  if (url.origin === self.location.origin) {
    if (url.pathname.includes('/photos/')) {
      if (/\/cover-(?:hero(?:-sm)?|card)\.webp$/.test(url.pathname)) {
        event.respondWith(
          staleWhileRevalidate(event, request, MEDIA_CACHE, MAX_MEDIA_ENTRIES)
        )
        return
      }
      event.respondWith(cacheFirst(event, request, MEDIA_CACHE, MAX_MEDIA_ENTRIES))
      return
    }
    if (url.pathname.includes('/assets/')) {
      event.respondWith(cacheFirst(event, request, ASSETS_CACHE, MAX_ASSETS_ENTRIES))
      return
    }
  }

  if (
    url.hostname === 'server.arcgisonline.com' ||
    url.hostname.endsWith('.basemaps.cartocdn.com')
  ) {
    event.respondWith(cacheFirst(event, request, TILE_CACHE, MAX_TILE_ENTRIES))
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstShell(request))
  }
})
