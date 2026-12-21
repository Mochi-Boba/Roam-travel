const decodedUrls = new Set<string>()
const preloadingUrls = new Set<string>()

const TRIP_ILLUSTRATION_IDS = new Set([
  '2026-norway-iceland',
  '2026-france-greece',
  '2025-egypt-uae',
  '2024-austria-hungary',
  '2025-korea',
  '2025-malaysia',
  '2024-hk-macao',
  '2024-japan',
])

export function getTripIllustrationSrc(tripId: string): string | null {
  return TRIP_ILLUSTRATION_IDS.has(tripId)
    ? `./illustrations/trip-${tripId}.webp`
    : null
}

/**
 * Resolve a lightweight 800px grid thumbnail path for day photos while keeping
 * cover banners and already-thumbnailed paths untouched.
 */
export function getThumbSrc(src: string): string {
  if (!src || src.includes('/thumbs/')) return src
  const match = src.match(/^(\.\/photos\/[^/]+)\/([^/]+\.(?:jpg|jpeg|webp))$/i)
  if (!match) return src
  const [, folder, filename] = match
  if (/^cover-(?:hero(?:-sm)?|card)\.(?:jpg|jpeg|webp)$/i.test(filename)) return src
  return `${folder}/thumbs/${filename}`
}

/**
 * Resolve the 1920×600 responsive hero variant paired with a 2880×900 cover-hero.webp.
 */
export function getHeroSmSrc(heroSrc?: string): string | undefined {
  if (!heroSrc) return undefined
  const match = heroSrc.match(/^(\.\/photos\/[^/]+)\/cover-hero\.webp$/i)
  return match ? `${match[1]}/cover-hero-sm.webp` : undefined
}

export function isImageDecoded(url: string): boolean {
  return Boolean(url) && decodedUrls.has(url)
}

export function markImageDecoded(url: string): void {
  if (url) decodedUrls.add(url)
}

/**
 * Deduplicated background preload for upcoming Lightbox photos or hero banners.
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

export function preloadHeroImage(heroSrc?: string, fallbackCover?: string): void {
  if (typeof window === 'undefined') return
  const heroSm = getHeroSmSrc(heroSrc)
  const effWidth = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2)
  const target =
    heroSm && effWidth <= 1920 ? heroSm : heroSrc || fallbackCover || ''
  preloadImage(target)
}
