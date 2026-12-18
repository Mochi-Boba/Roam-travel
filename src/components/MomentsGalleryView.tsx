import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { getThumbSrc, preloadImage } from '../utils/imageUrl'
import type { MomentPhotoItem } from '../utils/travelStats'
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

const INITIAL_BATCH = 36
const BATCH_STEP = 30

interface MomentsGalleryViewProps {
  photos: MomentPhotoItem[]
  onOpenLightbox: (input: LightboxInput) => void
}

export function MomentsGalleryView({
  photos,
  onOpenLightbox,
}: MomentsGalleryViewProps) {
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  const shuffledPhotos = useMemo(() => shufflePhotos(photos), [photos])

  const visiblePhotos = useMemo(
    () => shuffledPhotos.slice(0, visibleCount),
    [shuffledPhotos, visibleCount]
  )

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
        tripId: p.tripId,
        tripTitle: p.tripTitle,
      })),
    [shuffledPhotos]
  )

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-9 sm:px-8">
      <div className="border-b border-[#E5DFD3] pb-6">
        <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
          Visual Moments
        </div>
        <h1 className="mt-1.5 font-serif-editorial text-3xl font-bold text-[#1E1B18] sm:text-4xl">
          旅途瞬间
        </h1>
        <p className="mt-2 text-sm text-[#6E665C]">
          跨过年份与国界，把那些不想忘记的光线与风景铺成一面墙。
        </p>
      </div>

      {shuffledPhotos.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#D8D0C2] bg-[#FBF9F4]/60 px-6 py-14 text-center text-sm text-[#6E665C]">
          暂无照片。
        </div>
      ) : (
        <>
          <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {visiblePhotos.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => preloadImage(item.src)}
              onFocus={() => preloadImage(item.src)}
              onClick={() =>
                onOpenLightbox({
                  photos: lightboxPhotos,
                  initialIndex: idx,
                })
              }
              className="card-editorial group mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C65B3B]/45"
            >
              <div
                className={`relative w-full overflow-hidden bg-[#EAE3D7] ${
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
                  loading={idx < 6 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center text-[11px] text-white opacity-0 transition duration-300 group-hover:opacity-100">
                  <span className="truncate font-medium">{item.tripTitle}</span>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#8E8579]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#9A4026]">
                    <MapPin className="h-3 w-3" />
                    {item.location}
                  </span>
                  <span className="tabular-nums">{item.date}</span>
                </div>
                <p className="mt-1.5 line-clamp-1 text-sm font-medium text-[#1E1B18]">
                  {item.caption}
                </p>
              </div>
            </button>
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
