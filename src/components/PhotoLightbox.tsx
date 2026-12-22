import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, RotateCcw, X } from 'lucide-react'
import {
  isImageDecoded,
  markImageDecoded,
  preloadImage,
} from '../utils/imageUrl'
import { HandDrawnArrow, HandDrawnPinIcon } from './HandDrawnAccents'

export interface LightboxPhoto {
  src: string
  thumbSrc?: string
  caption: string
  location?: string
  date?: string
  dayNumber?: number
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
  onOpenTrip?: (tripId: string, dayNumber?: number) => void
}

interface ZoomState {
  scale: number
  x: number
  y: number
}

const IDENTITY_ZOOM: ZoomState = { scale: 1, x: 0, y: 0 }
const MIN_ZOOM = 1
const MAX_ZOOM = 3
const DOUBLE_TAP_ZOOM = 2.2

function clampPan(scale: number, x: number, y: number, el: HTMLDivElement | null): ZoomState {
  if (scale <= 1.01) return IDENTITY_ZOOM
  const maxX = el ? (el.clientWidth * (scale - 1)) / 2 : 300
  const maxY = el ? (el.clientHeight * (scale - 1)) / 2 : 240
  return {
    scale,
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  }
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
  const [zoom, setZoom] = useState<ZoomState>(IDENTITY_ZOOM)
  const [isDragging, setIsDragging] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const zoomRef = useRef<ZoomState>(zoom)
  zoomRef.current = zoom

  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null)
  const pinchRef = useRef<{ startDist: number; startScale: number } | null>(null)
  const panRef = useRef<{
    startX: number
    startY: number
    originX: number
    originY: number
    source: 'mouse' | 'touch'
  } | null>(null)

  if (prevInput !== input) {
    const nextIdx = input?.initialIndex ?? 0
    const nextSrc = input?.photos[nextIdx]?.src ?? input?.photos[0]?.src ?? ''
    setPrevInput(input)
    setIndex(nextIdx)
    setFullLoaded(isImageDecoded(nextSrc))
    setZoom(IDENTITY_ZOOM)
    setIsDragging(false)
  }

  const goToIndex = useCallback(
    (updater: (prev: number) => number) => {
      if (!input || input.photos.length === 0) return
      setIndex((prev) => {
        const next = updater(prev)
        if (next !== prev) {
          setZoom(IDENTITY_ZOOM)
          setIsDragging(false)
        }
        return next
      })
    },
    [input]
  )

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
      if (e.key === '0') {
        setZoom(IDENTITY_ZOOM)
        setIsDragging(false)
      }
      if (e.key === 'ArrowLeft') {
        goToIndex((i) => (i - 1 + input.photos.length) % input.photos.length)
      }
      if (e.key === 'ArrowRight') {
        goToIndex((i) => (i + 1) % input.photos.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [input, onClose, goToIndex])

  if (!input || input.photos.length === 0) return null

  const current = input.photos[index] ?? input.photos[0]
  const hasMultiple = input.photos.length > 1
  const isZoomed = zoom.scale > 1.02

  const toggleDoubleZoom = () => {
    setIsDragging(false)
    setZoom((prev) =>
      prev.scale > 1.05 ? IDENTITY_ZOOM : { scale: DOUBLE_TAP_ZOOM, x: 0, y: 0 }
    )
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const [t1, t2] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      pinchRef.current = {
        startDist: Math.max(10, dist),
        startScale: zoomRef.current.scale,
      }
      touchStartRef.current = null
      panRef.current = null
      setIsDragging(true)
      return
    }

    if (e.touches.length !== 1) return
    const t = e.touches[0]

    // Double-tap detection
    const now = Date.now()
    const lastTap = lastTapRef.current
    if (
      lastTap &&
      now - lastTap.time < 280 &&
      Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 30
    ) {
      lastTapRef.current = null
      touchStartRef.current = null
      panRef.current = null
      toggleDoubleZoom()
      return
    }
    lastTapRef.current = { time: now, x: t.clientX, y: t.clientY }

    if (zoomRef.current.scale > 1.02) {
      panRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        originX: zoomRef.current.x,
        originY: zoomRef.current.y,
        source: 'touch',
      }
      touchStartRef.current = null
      setIsDragging(true)
    } else if (hasMultiple) {
      touchStartRef.current = { x: t.clientX, y: t.clientY }
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const [t1, t2] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      const nextScale = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, pinchRef.current.startScale * (dist / pinchRef.current.startDist))
      )
      setZoom((prev) => clampPan(nextScale, prev.x, prev.y, stageRef.current))
      return
    }

    if (e.touches.length === 1 && panRef.current?.source === 'touch') {
      const t = e.touches[0]
      const pan = panRef.current
      setZoom(
        clampPan(
          zoomRef.current.scale,
          pan.originX + (t.clientX - pan.startX),
          pan.originY + (t.clientY - pan.startY),
          stageRef.current
        )
      )
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2 && pinchRef.current) {
      pinchRef.current = null
      setIsDragging(false)
      if (zoomRef.current.scale <= 1.05) {
        setZoom(IDENTITY_ZOOM)
      }
      return
    }

    if (panRef.current?.source === 'touch') {
      panRef.current = null
      setIsDragging(false)
      return
    }

    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start || !hasMultiple || isZoomed || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goToIndex((i) => (i + 1) % input.photos.length)
      } else {
        goToIndex((i) => (i - 1 + input.photos.length) % input.photos.length)
      }
    }
  }

  const handleMouseDownImage = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || zoomRef.current.scale <= 1.02) return
    e.preventDefault()
    panRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: zoomRef.current.x,
      originY: zoomRef.current.y,
      source: 'mouse',
    }
    setIsDragging(true)
  }

  const handleMouseMoveBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (panRef.current?.source !== 'mouse') return
    const pan = panRef.current
    setZoom(
      clampPan(
        zoomRef.current.scale,
        pan.originX + (e.clientX - pan.startX),
        pan.originY + (e.clientY - pan.startY),
        stageRef.current
      )
    )
  }

  const handleMouseUpBackdrop = () => {
    if (panRef.current?.source === 'mouse') {
      panRef.current = null
      setIsDragging(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#161311]/95 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
      onMouseMove={handleMouseMoveBackdrop}
      onMouseUp={handleMouseUpBackdrop}
      onMouseLeave={handleMouseUpBackdrop}
    >
      <div
        className="absolute right-5 top-5 z-20 flex items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {isZoomed && (
          <button
            type="button"
            onClick={() => {
              setZoom(IDENTITY_ZOOM)
              setIsDragging(false)
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium tabular-nums text-white transition hover:bg-white/20"
            aria-label="重置缩放"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>1×</span>
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20"
          aria-label="关闭大图"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div
        className="relative flex max-h-[82vh] w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex w-full items-center justify-center">
          {hasMultiple && (
            <button
              type="button"
              onClick={() =>
                goToIndex(
                  (i) => (i - 1 + input.photos.length) % input.photos.length
                )
              }
              className="absolute left-2 z-10 rounded-full border border-[#F6F3EC]/15 bg-black/50 p-2.5 text-[#FBF9F4] transition hover:border-[#F6F3EC]/35 hover:bg-black/75 sm:left-4"
              aria-label="上一张"
            >
              <HandDrawnArrow direction="left" className="h-5 w-5" />
            </button>
          )}

          <div
            ref={stageRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDownImage}
            onDoubleClick={toggleDoubleZoom}
            className={`relative flex max-h-[70vh] touch-none items-center justify-center overflow-hidden rounded-xl ${
              isZoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
          >
            <div
              style={{
                transform: `translate3d(${zoom.x}px, ${zoom.y}px, 0) scale(${zoom.scale})`,
              }}
              className={`relative flex max-h-[70vh] items-center justify-center will-change-transform ${
                isDragging ? 'transition-none' : 'transition-transform duration-200 ease-out'
              }`}
            >
              {current.thumbSrc && !fullLoaded && (
                <img
                  src={current.thumbSrc}
                  alt={current.caption}
                  draggable={false}
                  className="max-h-[70vh] w-auto max-w-full select-none rounded-xl object-contain shadow-2xl ring-1 ring-[#F6F3EC]/15"
                />
              )}
              <img
                key={current.src}
                src={current.src}
                alt={current.caption}
                decoding="async"
                draggable={false}
                onLoad={() => {
                  markImageDecoded(current.src)
                  setFullLoaded(true)
                }}
                className={`max-h-[70vh] w-auto max-w-full select-none rounded-xl object-contain shadow-2xl ring-1 ring-[#F6F3EC]/15 ${
                  current.thumbSrc && !fullLoaded
                    ? 'pointer-events-none absolute inset-0 m-auto opacity-0'
                    : 'opacity-100'
                }`}
              />
            </div>
          </div>

          {hasMultiple && (
            <button
              type="button"
              onClick={() => goToIndex((i) => (i + 1) % input.photos.length)}
              className="absolute right-2 z-10 rounded-full border border-[#F6F3EC]/15 bg-black/50 p-2.5 text-[#FBF9F4] transition hover:border-[#F6F3EC]/35 hover:bg-black/75 sm:right-4"
              aria-label="下一张"
            >
              <HandDrawnArrow direction="right" className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="mt-4 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-2 text-[#FBF9F4]">
          <div>
            <p className="font-serif-editorial text-[15px] font-medium leading-relaxed text-[#FBF9F4]">
              {current.caption}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#F6F3EC]/65">
              {current.location && (
                <span className="inline-flex items-center gap-1 text-[#F6F3EC]/85">
                  <HandDrawnPinIcon className="h-3.5 w-3.5 text-[#E38366]" />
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
                const dayNumber = current.dayNumber
                onClose()
                onOpenTrip(tripId, dayNumber)
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#F6F3EC]/20 bg-white/10 px-3.5 py-1.5 font-serif-editorial text-xs font-medium text-[#FBF9F4] transition hover:border-[#F6F3EC]/40 hover:bg-white/20"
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
