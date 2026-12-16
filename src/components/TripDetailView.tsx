import { useEffect, useState } from 'react'
import { ArrowLeft, BedDouble, Bus, Calendar, Compass, TrainFront } from 'lucide-react'
import { COUNTRY_BY_CODE } from '../data/countries'
import type { TravelTrip } from '../types/travel'
import type { LightboxInput } from './PhotoLightbox'
import { TripRouteMap } from './TripRouteMap'

interface TripDetailViewProps {
  trip: TravelTrip | null
  onBack: () => void
  onOpenLightbox: (input: LightboxInput) => void
}

export function TripDetailView({
  trip,
  onBack,
  onOpenLightbox,
}: TripDetailViewProps) {
  const [activeDay, setActiveDay] = useState<number>(trip?.days[0]?.day ?? 1)
  const [mapDay, setMapDay] = useState<number | null>(null)

  useEffect(() => {
    if (trip?.days[0]) {
      setActiveDay(trip.days[0].day)
    }
    setMapDay(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [trip?.id])

  if (!trip) {
    return (
      <div className="mx-auto max-w-[1240px] px-5 py-20 text-center sm:px-8">
        <p className="text-sm text-[#6E665C]">没有找到这趟旅程的记录。</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E1B18] px-4 py-2 text-xs font-medium text-[#F6F3EC]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回旅程列表
        </button>
      </div>
    )
  }

  const countriesText = trip.countryCodes
    .map((c) => COUNTRY_BY_CODE[c]?.nameZh ?? c)
    .join(' · ')

  const jumpToDay = (dayNumber: number) => {
    setActiveDay(dayNumber)
    const el = document.getElementById(`trip-day-${dayNumber}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-24 pt-7 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E665C] transition hover:text-[#1E1B18]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>返回旅程档案</span>
      </button>

      {/* Atmospheric Full-Bleed Hero Banner */}
      <div className="relative mt-4 h-72 overflow-hidden rounded-3xl border border-[#E5DFD3] sm:h-96">
        <img
          src={trip.cover}
          alt={trip.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
            <span className="rounded-full bg-[#C65B3B] px-3 py-0.5 font-medium text-white">
              {countriesText}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="h-3.5 w-3.5" />
              {trip.startDate} — {trip.endDate} · {trip.daysCount} 天
            </span>
          </div>

          <h1 className="mt-3 font-serif-editorial text-3xl font-bold text-white sm:text-5xl">
            {trip.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-white/80 sm:text-sm">
            {trip.routeSummary.map((stop, idx) => (
              <span key={stop} className="inline-flex items-center gap-1.5">
                <span>{stop}</span>
                {idx < trip.routeSummary.length - 1 && (
                  <span className="text-white/45">→</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Trip Summary Preface */}
      <div className="card-editorial mt-6 rounded-2xl p-6 sm:px-8 sm:py-6">
        <p className="text-sm leading-7 text-[#3A3530] sm:text-base sm:leading-8">
          {trip.summary}
        </p>
      </div>

      {/* Interactive Zoomable Route Map */}
      {trip.mapData && (
        <div className="mt-6">
          <TripRouteMap
            trip={trip}
            selectedDay={mapDay}
            onSelectDay={setMapDay}
          />
        </div>
      )}

      {/* Day-by-Day Reading Layout */}
      <div className="mt-8 flex flex-col gap-7 lg:flex-row">
        {/* Sticky Sidebar Outline (Desktop) / Horizontal Pills (Mobile) */}
        <aside className="lg:w-64 lg:shrink-0">
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E665C]">
              每日行程目录
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {trip.days.map((d) => {
                const isActive = activeDay === d.day
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => jumpToDay(d.day)}
                    className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? 'border-[#C65B3B]/40 bg-[#FBF9F4] text-[#1E1B18] shadow-sm'
                        : 'border-transparent bg-transparent text-[#6E665C] hover:border-[#E5DFD3] hover:bg-[#FBF9F4]/60 hover:text-[#1E1B18]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] tabular-nums">
                      <span
                        className={`font-semibold ${
                          isActive ? 'text-[#C65B3B]' : 'text-[#8E8579]'
                        }`}
                      >
                        Day {String(d.day).padStart(2, '0')}
                      </span>
                      <span className="text-[#9E9589]">{d.date}</span>
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs font-medium">
                      {d.title}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Main Day Cards */}
        <div className="flex-1 space-y-6">
          {trip.days.map((day) => {
            const photoCount = day.photos.length
            return (
              <article
                key={day.day}
                id={`trip-day-${day.day}`}
                className="card-editorial scroll-mt-24 rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="tabular-nums rounded-full bg-[#C65B3B] px-3 py-0.5 font-semibold text-white">
                      Day {String(day.day).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums text-[#8E8579]">{day.date}</span>
                  </div>

                  {trip.mapData && (
                    <button
                      type="button"
                      onClick={() => {
                        setMapDay(day.day)
                        document
                          .getElementById('trip-route-map')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD3] bg-[#F6F3EC] px-2.5 py-1 text-[11px] font-medium text-[#6E665C] transition hover:border-[#C65B3B]/45 hover:text-[#C65B3B]"
                    >
                      <Compass className="h-3 w-3" />
                      <span>在地图中查看</span>
                    </button>
                  )}
                </div>

                <h2 className="mt-3 font-serif-editorial text-2xl font-bold text-[#1E1B18] sm:text-[26px]">
                  {day.title}
                </h2>

                {(day.transport || day.hotel) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E665C]">
                    {day.transport && (
                      <span className="inline-flex items-center gap-1.5">
                        {day.transport.includes('火车') ? (
                          <TrainFront className="h-3.5 w-3.5 text-[#2B5B7D]" />
                        ) : (
                          <Bus className="h-3.5 w-3.5 text-[#C65B3B]" />
                        )}
                        <span>{day.transport}</span>
                      </span>
                    )}
                    {day.hotel && (
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="h-3.5 w-3.5 text-[#1E1B18]" />
                        <span>住宿：{day.hotel}</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Reflection Note */}
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#3A3530] sm:text-[15px] sm:leading-8">
                  {day.note}
                </p>

                {/* Adaptive Photo Grid */}
                {photoCount > 0 && (
                  <div
                    className={`mt-6 grid gap-4 ${
                      photoCount === 1
                        ? 'grid-cols-1'
                        : photoCount === 3 &&
                            (day.photos[0]?.aspect ?? 'landscape') !== 'landscape'
                          ? 'grid-cols-1 sm:grid-cols-3'
                          : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {day.photos.map((photo, idx) => {
                      const aspect = photo.aspect ?? 'landscape'
                      const isFeaturedWide =
                        photoCount === 3 && idx === 0 && aspect === 'landscape'
                      const aspectClass = isFeaturedWide
                        ? 'aspect-[16/10]'
                        : aspect === 'portrait'
                          ? 'aspect-[3/4]'
                          : aspect === 'square'
                            ? 'aspect-square'
                            : 'aspect-[4/3]'
                      const singleWidthClass =
                        photoCount === 1
                          ? aspect === 'portrait'
                            ? 'max-w-md'
                            : aspect === 'square'
                              ? 'max-w-lg'
                              : ''
                          : ''

                      return (
                        <figure
                          key={idx}
                          className={`group ${
                            isFeaturedWide ? 'sm:col-span-2' : ''
                          } ${singleWidthClass}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox({
                                photos: day.photos.map((p) => ({
                                  src: p.src,
                                  caption: p.caption || day.title,
                                  location: p.location || day.stops?.[0] || '',
                                  date: day.date,
                                  tripId: trip.id,
                                  tripTitle: trip.title,
                                })),
                                initialIndex: idx,
                              })
                            }
                            className="block w-full overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7]"
                          >
                            <img
                              src={photo.src}
                              alt={photo.caption || day.title}
                              className={`w-full object-cover transition duration-500 group-hover:scale-[1.02] ${aspectClass}`}
                            />
                          </button>
                          {(photo.caption || photo.location) && (
                            <figcaption className="mt-2 flex items-center justify-between gap-2 text-xs text-[#6E665C]">
                              <span>{photo.caption}</span>
                              {photo.location && (
                                <span className="shrink-0 text-[#9E9589]">
                                  {photo.location}
                                </span>
                              )}
                            </figcaption>
                          )}
                        </figure>
                      )
                    })}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
