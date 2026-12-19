const decodedUrls = new Set<string>()
const preloadingUrls = new Set<string>()

/**
 * Resolve a lightweight 960px grid thumbnail path for day photos while keeping
 * hero banners (`cover-hero.webp`) and already-thumbnailed paths untouched.
 */
export function getThumbSrc(src: string): string {
  if (!src || src.includes('/thumbs/')) return src
  const match = src.match(/^(\.\/photos\/[^/]+)\/([^/]+\.(?:jpg|jpeg|webp))$/i)
  if (!match) return src
  const [, folder, filename] = match
  if (/^cover-hero\.(?:jpg|jpeg|webp)$/i.test(filename)) return src
  return `${folder}/thumbs/${filename}`
}

export function isImageDecoded(url: string): boolean {
  return Boolean(url) && decodedUrls.has(url)
}

export function markImageDecoded(url: string): void {
  if (url) decodedUrls.add(url)
}

/**
 * Deduplicated background preload for upcoming Lightbox photos.
 */
export function preloadImage(url: string): void {
  if (typeof window === 'undefined' || !url) return
  if (decodedUrls.has(url) || preloadingUrls.has(url)) return

  preloadingUrls.add(url)
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => {
    decodedUrls.add(url)
    preloadingUrls.delete(url)
  }
  img.onerror = () => {
    preloadingUrls.delete(url)
  }
  img.src = url
}
