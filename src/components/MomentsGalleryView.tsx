import { useEffect, useMemo, useRef, useState } from 'react'
import { getCachedAllTrips, loadAllTrips } from '../content/trips'
import { getThumbSrc, preloadImage } from '../utils/imageUrl'
import { collectMomentPhotos, type MomentPhotoItem } from '../utils/travelStats'
import {
  HandDrawnDashedRule,
  HandDrawnPinIcon,
  HandDrawnShuffleIcon,
} from './HandDrawnAccents'
import type { LightboxInput } from './PhotoLightbox'
import { SmartImage } from './SmartImage'

function shufflePhotos(items: MomentPhotoItem[]): MomentPhotoItem[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const INITIAL_BATCH = 15
const BATCH_STEP = 15

function getColumnCountFromViewport(): number {
  if (typeof window === 'undefined') return 3
  if (window.matchMedia('(min-width: 1024px)').matches) return 3
  if (window.matchMedia('(min-width: 640px)').matches) return 2
  return 1
}

function useColumnCount(): number {
  const [columnCount, setColumnCount] = useState<number>(getColumnCountFromViewport)

  useEffect(() => {
    const lgQuery = window.matchMedia('(min-width: 1024px)')
    const smQuery = window.matchMedia('(min-width: 640px)')
    const update = () => setColumnCount(getColumnCountFromViewport())

    lgQuery.addEventListener('change', update)
    smQuery.addEventListener('change', update)
    return () => {
      lgQuery.removeEventListener('change', update)
      smQuery.removeEventListener('change', update)
    }
  }, [])

  return columnCount
}

function getAspectWeight(aspect: MomentPhotoItem['aspect']): number {
  const imgWeight = aspect === 'portrait' ? 1.33 : aspect === 'square' ? 1 : 0.75
  return imgWeight + 0.28
}

interface MomentsGalleryViewProps {
  onOpenLightbox: (input: LightboxInput) => void
}

export function MomentsGalleryView({ onOpenLightbox }: MomentsGalleryViewProps) {
  const [photos, setPhotos] = useState<MomentPhotoItem[] | null>(() => {
    const cached = getCachedAllTrips()
    return cached ? collectMomentPhotos(cached) : null
  })
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH)
  const [shuffleSeed, setShuffleSeed] = useState<number>(0)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const columnCount = useColumnCount()

  useEffect(() => {
    if (photos !== null) return
    let active = true
    loadAllTrips().then((trips) => {
      if (active) setPhotos(collectMomentPhotos(trips))
    })
    return () => {
      active = false
    }
  }, [photos])

  const shuffledPhotos = useMemo(() => {
    if (!photos) return []
    void shuffleSeed
    return shufflePhotos(photos)
  }, [photos, shuffleSeed])

  const visiblePhotos = useMemo(
    () => shuffledPhotos.slice(0, visibleCount),
    [shuffledPhotos, visibleCount]
  )

  const columns = useMemo(() => {
    const cols: Array<Array<{ item: MomentPhotoItem; originalIndex: number }>> =
      Array.from({ length: columnCount }, () => [])
    const heights = new Array<number>(columnCount).fill(0)

    visiblePhotos.forEach((item, idx) => {
      let shortestIdx = 0
      for (let c = 1; c < columnCount; c++) {
        if (heights[c] < heights[shortestIdx]) {
          shortestIdx = c
        }
      }
      cols[shortestIdx].push({ item, originalIndex: idx })
      heights[shortestIdx] += getAspectWeight(item.aspect)
    })

    return cols
  }, [visiblePhotos, columnCount])

  useEffect(() => {
    const sentinel = loadMoreRef.current
    if (!sentinel || visibleCount >= shuffledPhotos.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) =>
            Math.min(prev + BATCH_STEP, shuffledPhotos.length)
          )
        }
      },
      { rootMargin: '600px' }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [visibleCount, shuffledPhotos.length])

  const lightboxPhotos = useMemo(
    () =>
      shuffledPhotos.map((p) => ({
        src: p.src,
        thumbSrc: getThumbSrc(p.src),
        caption: p.caption,
        location: p.location,
        date: p.date,
        dayNumber: p.dayNumber,
        tripId: p.tripId,
        tripTitle: p.tripTitle,
      })),
    [shuffledPhotos]
  )

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-9 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
            Visual Moments
          </div>
          <div className="mt-1.5 flex items-baseline">
            <h1 className="font-serif-editorial text-3xl font-bold text-[#1E1B18] sm:text-4xl">
              旅途瞬间
            </h1>
            {shuffledPhotos.length > 0 && (
              <span className="ml-2.5 tabular-nums text-sm text-[#8E8579]">
                {shuffledPhotos.length} 张
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-[#6E665C]">
            跨过年份与国界，把那些不想忘记的光线与风景铺成一面墙。
          </p>
        </div>

        <div className="flex items-end gap-3 sm:gap-4">
          <img
            src="./illustrations/moments-camera.webp"
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            className="h-14 w-auto select-none mix-blend-multiply sm:h-24"
          />
          {shuffledPhotos.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setShuffleSeed((s) => s + 1)
                setVisibleCount(INITIAL_BATCH)
              }}
              className="group inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#D8D0C2] bg-[#FBF9F4] px-3.5 py-1.5 font-serif-editorial text-[13px] font-medium text-[#6E665C] transition hover:border-[#C65B3B]/60 hover:text-[#C65B3B]"
            >
              <HandDrawnShuffleIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
              <span>换个顺序</span>
            </button>
          )}
        </div>
      </div>

      <HandDrawnDashedRule className="mt-5 h-2 w-full" />

      {photos === null ? (
        <div
          className="mt-8 grid animate-pulse grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="照片加载中"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card-editorial overflow-hidden rounded-2xl p-2.5">
              <div
                className={`w-full rounded-xl bg-[#EAE3D7]/75 ${
                  i % 2 === 0 ? 'aspect-[4/3]' : 'aspect-[3/4]'
                }`}
              />
              <div className="space-y-2 px-1.5 pb-1.5 pt-3">
                <div className="h-3 w-1/2 rounded bg-[#EAE3D7]/70" />
                <div className="h-3.5 w-4/5 rounded bg-[#EAE3D7]/60" />
              </div>
            </div>
          ))}
        </div>
      ) : shuffledPhotos.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#D8D0C2] bg-[#FBF9F4]/60 px-6 py-12 text-center text-sm text-[#6E665C]">
          <img
            src="./illustrations/empty-state-search.webp"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="mx-auto mb-3 h-28 w-auto select-none mix-blend-multiply sm:h-32"
          />
          暂无照片。
        </div>
      ) : (
        <>
          <div
            className={`mt-8 grid items-start gap-5 ${
              columnCount === 3
                ? 'grid-cols-3'
                : columnCount === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
            }`}
          >
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-5">
                {col.map(({ item, originalIndex }) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => {
                      void import('./PhotoLightbox')
                      preloadImage(item.src)
                    }}
                    onFocus={() => {
                      void import('./PhotoLightbox')
                      preloadImage(item.src)
                    }}
                    onClick={() =>
                      onOpenLightbox({
                        photos: lightboxPhotos,
                        initialIndex: originalIndex,
                      })
                    }
                    className="card-editorial moment-card-cv group block w-full overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C65B3B]/45"
                  >
                    <div className="p-2.5 pb-0">
                      <div
                        className={`relative w-full overflow-hidden rounded-xl bg-[#EAE3D7] ${
                          item.aspect === 'portrait'
                            ? 'aspect-[3/4]'
                            : item.aspect === 'square'
                              ? 'aspect-square'
                              : 'aspect-[4/3]'
                        }`}
                      >
                        <SmartImage
                          src={getThumbSrc(item.src)}
                          fallbackSrc={item.src}
                          alt={item.caption}
                          loading={originalIndex < 6 ? 'eager' : 'lazy'}
                          fetchPriority={originalIndex < 3 ? 'high' : undefined}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center text-[11px] text-white opacity-0 transition duration-300 group-hover:opacity-100">
                          <span className="truncate font-medium">{item.tripTitle}</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#8E8579]">
                        <span className="inline-flex min-w-0 items-center gap-1 font-medium text-[#9A4026]">
                          <HandDrawnPinIcon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </span>
                        <span className="shrink-0 tabular-nums">{item.date}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 font-serif-editorial text-[14px] font-medium leading-relaxed text-[#1E1B18]">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
          {visibleCount < shuffledPhotos.length && (
            <div ref={loadMoreRef} className="h-8 w-full" aria-hidden="true" />
          )}
        </>
      )}
    </div>
  )
}
