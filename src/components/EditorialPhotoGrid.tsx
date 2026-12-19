import { memo, useMemo, type ReactNode } from 'react'
import type { DayPhoto, TravelTrip, TripDay } from '../types/travel'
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
  onOpenLightbox: (input: LightboxInput) => void
}

function stack(...rows: ReactNode[]) {
  return <div className="mt-5 space-y-2.5">{rows}</div>
}

export const EditorialPhotoGrid = memo(function EditorialPhotoGrid({
  photos,
  day,
  trip,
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
        tripId: trip.id,
        tripTitle: trip.title,
      })),
    [photos, day.title, day.stops, day.date, trip.id, trip.title]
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
    return (
      <button
        key={index}
        type="button"
        onMouseEnter={() => preloadImage(photo.src)}
        onFocus={() => preloadImage(photo.src)}
        onClick={() => openAt(index)}
        className={`group relative block w-full overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C65B3B] ${buttonClass}`}
      >
        <SmartImage
          src={hiRes ? photo.src : getThumbSrc(photo.src)}
          fallbackSrc={hiRes ? undefined : photo.src}
          alt={photo.caption || day.title}
          loading={day.day === 1 && index < 2 ? 'eager' : 'lazy'}
          className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${imageClass}`}
        />
        {(photo.caption || photo.location) && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-2.5 pt-8 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
            {photo.location && (
              <p className="text-[10px] font-medium tracking-wide text-[#FDE68A]">
                {photo.location}
              </p>
            )}
            {photo.caption && (
              <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-white">
                {photo.caption}
              </p>
            )}
          </div>
        )}
      </button>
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
