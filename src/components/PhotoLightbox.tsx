import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react'
import {
  isImageDecoded,
  markImageDecoded,
  preloadImage,
} from '../utils/imageUrl'

export interface LightboxPhoto {
  src: string
  thumbSrc?: string
  caption: string
  location?: string
  date?: string
  tripId?: string
  tripTitle?: string
}

export interface LightboxInput {
  photos: LightboxPhoto[]
  initialIndex: number
}

interface PhotoLightboxProps {
  input: LightboxInput | null
  onClose: () => void
  onOpenTrip?: (tripId: string) => void
}

export function PhotoLightbox({
  input,
  onClose,
  onOpenTrip,
}: PhotoLightboxProps) {
  const [prevInput, setPrevInput] = useState<LightboxInput | null>(input)
  const [index, setIndex] = useState(() => input?.initialIndex ?? 0)
  const [fullLoaded, setFullLoaded] = useState(() =>
    isImageDecoded(input?.photos[input.initialIndex]?.src ?? '')
  )
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  if (prevInput !== input) {
    const nextIdx = input?.initialIndex ?? 0
    const nextSrc = input?.photos[nextIdx]?.src ?? input?.photos[0]?.src ?? ''
    setPrevInput(input)
    setIndex(nextIdx)
    setFullLoaded(isImageDecoded(nextSrc))
  }

  const activePhotoSrc = input?.photos[index]?.src ?? input?.photos[0]?.src ?? ''

  useEffect(() => {
    if (!activePhotoSrc) return
    setFullLoaded(isImageDecoded(activePhotoSrc))
  }, [activePhotoSrc])

  useEffect(() => {
    if (!input || input.photos.length <= 1) return
    const next = input.photos[(index + 1) % input.photos.length]
    const prev =
      input.photos[(index - 1 + input.photos.length) % input.photos.length]
    if (next?.src) preloadImage(next.src)
    if (prev?.src) preloadImage(prev.src)
  }, [input, index])

  useEffect(() => {
    if (!input) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + input.photos.length) % input.photos.length)
      }
      if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % input.photos.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [input, onClose])

  if (!input || input.photos.length === 0) return null

  const current = input.photos[index] ?? input.photos[0]
  const hasMultiple = input.photos.length > 1

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || e.touches.length !== 1) return
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start || !hasMultiple || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        setIndex((i) => (i + 1) % input.photos.length)
      } else {
        setIndex((i) => (i - 1 + input.photos.length) % input.photos.length)
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#161311]/95 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20"
        aria-label="关闭大图"
      >
        <X className="h-5 w-5" />
      </button>

      <div
        className="relative flex max-h-[82vh] w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex w-full items-center justify-center">
          {hasMultiple && (
            <button
              type="button"
              onClick={() =>
                setIndex(
                  (i) => (i - 1 + input.photos.length) % input.photos.length
                )
              }
              className="absolute left-2 z-10 rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/75 sm:left-4"
              aria-label="上一张"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div className="relative flex max-h-[70vh] items-center justify-center">
            {current.thumbSrc && !fullLoaded && (
              <img
                src={current.thumbSrc}
                alt={current.caption}
                className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}
            <img
              key={current.src}
              src={current.src}
              alt={current.caption}
              decoding="async"
              onLoad={() => {
                markImageDecoded(current.src)
                setFullLoaded(true)
              }}
              className={`max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-2xl ${
                current.thumbSrc && !fullLoaded
                  ? 'pointer-events-none absolute inset-0 m-auto opacity-0'
                  : 'opacity-100'
              }`}
            />
          </div>

          {hasMultiple && (
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % input.photos.length)}
              className="absolute right-2 z-10 rounded-full bg-black/50 p-2.5 text-white transition hover:bg-black/75 sm:right-4"
              aria-label="下一张"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="mt-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-2 text-white">
          <div>
            <p className="text-sm font-medium text-white/95">{current.caption}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/65">
              {current.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#E38366]" />
                  {current.location}
                </span>
              )}
              {current.date && <span className="tabular-nums">· {current.date}</span>}
              {hasMultiple && (
                <span className="tabular-nums">
                  · {index + 1} / {input.photos.length}
                </span>
              )}
            </div>
          </div>

          {current.tripId && current.tripTitle && onOpenTrip && (
            <button
              type="button"
              onClick={() => {
                const tripId = current.tripId!
                onClose()
                onOpenTrip(tripId)
              }}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
            >
              <span>{current.tripTitle}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
