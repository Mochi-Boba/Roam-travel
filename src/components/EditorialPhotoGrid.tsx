import { memo, useMemo, type ReactNode } from 'react'
import { MapPin } from 'lucide-react'
import type { DayPhoto, MapWaypoint, TravelTrip, TripDay } from '../types/travel'
import { getThumbSrc, preloadImage } from '../utils/imageUrl'
import type { LightboxInput } from './PhotoLightbox'
import { SmartImage } from './SmartImage'

interface IndexedPhoto {
  photo: DayPhoto
  index: number
}

interface EditorialPhotoGridProps {
  photos: DayPhoto[]
  day: TripDay
  trip: TravelTrip
  sightByPhotoKey?: Map<string, MapWaypoint>
  onHoverPhotoSight?: (sightId: string | null) => void
  onLocatePhotoSight?: (dayNumber: number, sightId: string) => void
  onOpenLightbox: (input: LightboxInput) => void
}

function stack(...rows: ReactNode[]) {
  return <div className="mt-5 space-y-2.5">{rows}</div>
}

export const EditorialPhotoGrid = memo(function EditorialPhotoGrid({
  photos,
  day,
  trip,
  sightByPhotoKey,
  onHoverPhotoSight,
  onLocatePhotoSight,
  onOpenLightbox,
}: EditorialPhotoGridProps) {
  const count = photos.length
  const lightboxPhotos = useMemo(
    () =>
      photos.map((p) => ({
        src: p.src,
        thumbSrc: getThumbSrc(p.src),
        caption: p.caption || day.title,
        location: p.location || day.stops?.[0] || '',
        date: day.date,
        dayNumber: day.day,
        tripId: trip.id,
        tripTitle: trip.title,
      })),
    [photos, day.title, day.stops, day.date, day.day, trip.id, trip.title]
  )

  const openAt = (initialIndex: number) =>
    onOpenLightbox({
      photos: lightboxPhotos,
      initialIndex,
    })

  const renderTile = (
    item: IndexedPhoto,
    imageClass: string,
    buttonClass = '',
    hiRes = false
  ) => {
    const { photo, index } = item
    const matchedSight = sightByPhotoKey?.get(`${day.day}:${index}`) ?? null

    return (
      <div
        key={index}
        className={`group relative w-full overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7] ${buttonClass}`}
        onMouseEnter={() => {
          void import('./PhotoLightbox')
          preloadImage(photo.src)
          if (matchedSight) onHoverPhotoSight?.(matchedSight.id)
        }}
        onMouseLeave={() => {
          if (matchedSight) onHoverPhotoSight?.(null)
        }}
      >
        <button
          type="button"
          onFocus={() => {
            void import('./PhotoLightbox')
            preloadImage(photo.src)
            if (matchedSight) onHoverPhotoSight?.(matchedSight.id)
          }}
          onBlur={() => {
            if (matchedSight) onHoverPhotoSight?.(null)
          }}
          onClick={() => openAt(index)}
          className="block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C65B3B]"
        >
          <SmartImage
            src={hiRes ? photo.src : getThumbSrc(photo.src)}
            fallbackSrc={hiRes ? undefined : photo.src}
            alt={photo.caption || day.title}
            loading={day.day === 1 && index < 2 ? 'eager' : 'lazy'}
            className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${imageClass}`}
          />
          {(photo.caption || photo.location) && (
            <div className="photo-caption-overlay pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-2 pt-7">
              {photo.location ? (
                <p className="truncate text-[10px] font-medium tracking-wide text-[#FDE68A]">
                  {photo.location}
                </p>
              ) : (
                photo.caption && (
                  <p className="truncate text-[10px] font-medium tracking-wide text-white/95">
                    {photo.caption}
                  </p>
                )
              )}
              {photo.caption && photo.location && (
                <p className="photo-caption-detail mt-0.5 line-clamp-2 text-xs leading-snug text-white">
                  {photo.caption}
                </p>
              )}
            </div>
          )}
        </button>

        {matchedSight && onLocatePhotoSight && (
          <button
            type="button"
            title={`在地图中定位：${matchedSight.name}`}
            aria-label={`在地图中定位：${matchedSight.name}`}
            onClick={(e) => {
              e.stopPropagation()
              onLocatePhotoSight(day.day, matchedSight.id)
            }}
            className="photo-locate-btn absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-[#C65B3B]"
          >
            <MapPin className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    )
  }

  const row = (
    list: IndexedPhoto[],
    gridClass: string,
    aspectClass: string,
    hiRes = false
  ) => (
    <div className={`grid gap-2.5 ${gridClass}`}>
      {list.map((it) => renderTile(it, aspectClass, '', hiRes))}
    </div>
  )

  const mixedRow = (
    heightClass: string,
    tiles: Array<{
      item: IndexedPhoto
      mobileAspect: string
      spanClass: string
      hiRes?: boolean
    }>
  ) => (
    <div className={`grid grid-cols-1 gap-2.5 ${heightClass} sm:grid-cols-12`}>
      {tiles.map(({ item, mobileAspect, spanClass, hiRes }) =>
        renderTile(
          item,
          `${mobileAspect} sm:aspect-auto sm:h-full`,
          `${spanClass} sm:h-full`,
          hiRes
        )
      )}
    </div>
  )

  const pairRow = (list: IndexedPhoto[], hiRes = true) =>
    row(list, 'grid-cols-1 sm:grid-cols-2', 'aspect-[4/3]', hiRes)

  const portraitPair = (list: IndexedPhoto[], hiRes = true) =>
    row(list, 'grid-cols-2', 'aspect-[4/5]', hiRes)

  const landscapeTrio = (list: IndexedPhoto[]) =>
    row(list, 'grid-cols-1 sm:grid-cols-3', 'aspect-[4/3]')

  const portraitTrio = (list: IndexedPhoto[], aspectClass: string, responsive = false) =>
    row(list, responsive ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3', aspectClass)

  const portraitQuad = (list: IndexedPhoto[]) =>
    row(list, 'grid-cols-2 sm:grid-cols-4', 'aspect-[3/4]')

  const items: IndexedPhoto[] = photos.map((photo, index) => ({ photo, index }))
  const L = items.filter((it) => (it.photo.aspect ?? 'landscape') !== 'portrait')
  const P = items.filter((it) => it.photo.aspect === 'portrait')

  if (count === 1) {
    const aspect = photos[0]?.aspect ?? 'landscape'
    const aspectClass =
      aspect === 'portrait'
        ? 'aspect-[3/4]'
        : aspect === 'square'
          ? 'aspect-square'
          : 'aspect-[16/10]'
    const widthClass =
      aspect === 'portrait'
        ? 'max-w-md'
        : aspect === 'square'
          ? 'max-w-lg'
          : ''
    return <div className="mt-5">{renderTile(items[0], aspectClass, widthClass, true)}</div>
  }

  if (count === 2) {
    if (P.length === 2) return <div className="mt-5">{portraitPair(P)}</div>
    if (L.length === 1 && P.length === 1) {
      return (
        <div className="mt-5">
          {mixedRow('sm:h-[310px]', [
            { item: L[0], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-8', hiRes: true },
            { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-4', hiRes: true },
          ])}
        </div>
      )
    }
    return <div className="mt-5">{pairRow(items)}</div>
  }

  if (count === 3) {
    if (P.length === 3) return <div className="mt-5">{portraitTrio(P, 'aspect-[4/5]', true)}</div>
    if (L.length === 1 && P.length === 2) {
      return stack(renderTile(L[0], 'aspect-[16/10]', '', true), portraitPair(P))
    }
    if (L.length === 2 && P.length === 1) {
      return (
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="flex flex-col gap-2.5 sm:col-span-7">
            {L.map((it) => renderTile(it, 'aspect-[16/10]', '', true))}
          </div>
          {renderTile(P[0], 'aspect-[4/5] sm:aspect-auto sm:h-full', 'sm:col-span-5 sm:h-full', true)}
        </div>
      )
    }
    return stack(renderTile(L[0], 'aspect-[16/10]', '', true), pairRow(L.slice(1)))
  }

  if (count === 4) {
    if (L.length === 1 && P.length === 3) {
      return stack(renderTile(L[0], 'aspect-[16/10]', '', true), portraitTrio(P, 'aspect-[4/5]', true))
    }
    if (L.length === 2 && P.length === 2) return stack(pairRow(L), portraitPair(P))
    if (L.length === 3 && P.length === 1) {
      return stack(
        pairRow(L.slice(0, 2)),
        mixedRow('sm:h-[310px]', [
          { item: L[2], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-8', hiRes: true },
          { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-4', hiRes: true },
        ])
      )
    }
    if (P.length === 4) return <div className="mt-5">{portraitQuad(P)}</div>
    return <div className="mt-5">{pairRow(items)}</div>
  }

  if (count === 5) {
    if (L.length === 2 && P.length === 3) return stack(pairRow(L), portraitTrio(P, 'aspect-[4/5]'))
    if (L.length === 5) return stack(pairRow(L.slice(0, 2)), landscapeTrio(L.slice(2)))
    if (P.length === 5) return stack(portraitPair(P.slice(0, 2)), portraitTrio(P.slice(2), 'aspect-[3/4]'))
    if (L.length === 1 && P.length === 4) {
      return stack(renderTile(L[0], 'aspect-[16/10]', '', true), portraitQuad(P))
    }
    if (L.length === 3 && P.length === 2) return stack(landscapeTrio(L), portraitPair(P))
    return stack(
      pairRow(L.slice(0, 2)),
      mixedRow('sm:h-[205px]', [
        { item: L[2], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-5' },
        { item: L[3], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-4' },
        { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
      ])
    )
  }

  if (count === 6) {
    if (P.length === 6) return <div className="mt-5">{portraitTrio(P, 'aspect-[3/4]', true)}</div>
    if (L.length === 6) {
      return <div className="mt-5">{row(L, 'grid-cols-2 sm:grid-cols-3', 'aspect-[4/3]')}</div>
    }
    if (L.length === 2 && P.length === 4) return stack(pairRow(L), portraitQuad(P))
    if (L.length === 3 && P.length === 3) return stack(landscapeTrio(L), portraitTrio(P, 'aspect-[4/5]'))
    if (L.length === 4 && P.length === 2) {
      return stack(
        landscapeTrio(L.slice(0, 3)),
        mixedRow('sm:h-[235px]', [
          { item: L[3], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-6', hiRes: true },
          { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
          { item: P[1], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
        ])
      )
    }
    if (L.length === 5 && P.length === 1) {
      return stack(
        landscapeTrio(L.slice(0, 3)),
        mixedRow('sm:h-[205px]', [
          { item: L[3], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-5' },
          { item: L[4], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-4' },
          { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
        ])
      )
    }
    return stack(
      mixedRow('sm:h-[235px]', [
        { item: L[0], mobileAspect: 'aspect-[4/3]', spanClass: 'sm:col-span-6', hiRes: true },
        { item: P[0], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
        { item: P[1], mobileAspect: 'aspect-[4/5]', spanClass: 'sm:col-span-3' },
      ]),
      portraitTrio(P.slice(2), 'aspect-[4/5]')
    )
  }

  return (
    <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((it) =>
        renderTile(it, it.photo.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-[4/3]')
      )}
    </div>
  )
})
