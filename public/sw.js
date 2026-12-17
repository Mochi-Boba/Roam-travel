const MEDIA_CACHE = 'roam-media-v1'
const ASSETS_CACHE = 'roam-assets-v1'
const TILE_CACHE = 'roam-tiles-v1'
const SHELL_CACHE = 'roam-shell-v1'
const KEEP_CACHES = new Set([MEDIA_CACHE, ASSETS_CACHE, TILE_CACHE, SHELL_CACHE])
const MAX_MEDIA_ENTRIES = 600
const MAX_ASSETS_ENTRIES = 80
const MAX_TILE_ENTRIES = 250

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

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached

  const response = await fetch(request)
  if (response && (response.ok || response.type === 'opaque')) {
    await cache.put(request, response.clone())
    if (maxEntries) {
      const keys = await cache.keys()
      if (keys.length > maxEntries) {
        const excess = keys.length - maxEntries
        await Promise.all(keys.slice(0, excess).map((k) => cache.delete(k)))
      }
    }
  }
  return response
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
      event.respondWith(cacheFirst(request, MEDIA_CACHE, MAX_MEDIA_ENTRIES))
      return
    }
    if (url.pathname.includes('/assets/')) {
      event.respondWith(cacheFirst(request, ASSETS_CACHE, MAX_ASSETS_ENTRIES))
      return
    }
  }

  if (url.hostname === 'server.arcgisonline.com') {
    event.respondWith(cacheFirst(request, TILE_CACHE, MAX_TILE_ENTRIES))
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstShell(request))
  }
})
