import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BedDouble,
  Bus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrainFront,
} from 'lucide-react'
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
  const [selectedDay, setSelectedDay] = useState<number | null>(
    trip?.days[0]?.day ?? null
  )
  const dayBarRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const dayArticleRefs = useRef<Record<number, HTMLElement | null>>({})
  const currentObservedDayRef = useRef<number | null>(trip?.days[0]?.day ?? null)
  const overviewHoldDayRef = useRef<number | null>(null)
  const programmaticScrollUntilRef = useRef<number>(0)

  // Reset when switching trips
  useEffect(() => {
    const firstDay = trip?.days[0]?.day ?? null
    setSelectedDay(firstDay)
    currentObservedDayRef.current = firstDay
    overviewHoldDayRef.current = null
    programmaticScrollUntilRef.current = 0
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [trip?.id])

  // Keep active Day pill visible in horizontal scroll bar
  useEffect(() => {
    if (selectedDay === null) return
    const btn = dayBarRefs.current[selectedDay]
    if (btn) {
      btn.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
    }
  }, [selectedDay])

  // Bidirectional Scroll-Spy syncing reading position -> selectedDay & pinned map
  useEffect(() => {
    if (!trip || trip.days.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const now = Date.now()
        if (now < programmaticScrollUntilRef.current) return

        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)

        if (visible.length === 0) return
        const dayAttr = visible[0].target.getAttribute('data-day')
        const visibleDay = dayAttr ? Number(dayAttr) : null
        if (!visibleDay || !Number.isFinite(visibleDay)) return

        currentObservedDayRef.current = visibleDay

        if (overviewHoldDayRef.current !== null) {
          if (visibleDay === overviewHoldDayRef.current) {
            return
          }
          overviewHoldDayRef.current = null
        }

        setSelectedDay(visibleDay)
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: 0.01,
      }
    )

    trip.days.forEach((d) => {
      const el = dayArticleRefs.current[d.day]
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [trip])

  const handleJumpToDay = useCallback((dayNumber: number) => {
    overviewHoldDayRef.current = null
    programmaticScrollUntilRef.current = Date.now() + 850
    setSelectedDay(dayNumber)
    currentObservedDayRef.current = dayNumber

    const el = dayArticleRefs.current[dayNumber]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const handleOverviewMode = useCallback(() => {
    overviewHoldDayRef.current = currentObservedDayRef.current
    setSelectedDay(null)
  }, [])

  if (!trip) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-20 text-center sm:px-8">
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

  const currentIdx =
    selectedDay !== null
      ? trip.days.findIndex((d) => d.day === selectedDay)
      : -1
  const prevDay =
    currentIdx > 0 ? trip.days[currentIdx - 1].day : null
  const nextDay =
    currentIdx >= 0 && currentIdx < trip.days.length - 1
      ? trip.days[currentIdx + 1].day
      : currentIdx === -1 && trip.days.length > 0
        ? trip.days[0].day
        : null

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-6 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E665C] transition hover:text-[#1E1B18]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>返回旅程档案</span>
      </button>

      {/* Compact Editorial Hero Banner */}
      <div className="relative mt-3.5 h-48 overflow-hidden rounded-3xl border border-[#E5DFD3] sm:h-60">
        <img
          src={trip.cover}
          alt={trip.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/32 to-black/15" />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
            <span className="rounded-full bg-[#C65B3B] px-3 py-0.5 font-medium text-white">
              {countriesText}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Calendar className="h-3.5 w-3.5" />
              {trip.startDate} — {trip.endDate} · {trip.daysCount} 天
            </span>
          </div>

          <h1 className="mt-2.5 font-serif-editorial text-2xl font-bold text-white sm:text-4xl">
            {trip.title}
          </h1>
        </div>
      </div>

      {/* Single Unified Sticky Day Switcher Bar */}
      <div className="sticky top-16 z-20 -mx-5 mt-5 border-b border-[#E5DFD3] bg-[#F6F3EC]/92 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
            {trip.mapData && (
              <button
                type="button"
                onClick={handleOverviewMode}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedDay === null
                    ? 'bg-[#1E1B18] text-[#F6F3EC]'
                    : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                全景
              </button>
            )}

            {trip.days.map((d) => {
              const isSelected = selectedDay === d.day
              return (
                <button
                  key={d.day}
                  ref={(el) => {
                    dayBarRefs.current[d.day] = el
                  }}
                  type="button"
                  title={`${d.date} · ${d.title}`}
                  onClick={() => handleJumpToDay(d.day)}
                  className={`tabular-nums shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-[#C65B3B] text-white shadow-sm'
                      : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:border-[#C65B3B]/40 hover:text-[#1E1B18]'
                  }`}
                >
                  Day {String(d.day).padStart(2, '0')}
                </button>
              )
            })}
          </div>

          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            <button
              type="button"
              disabled={prevDay === null}
              onClick={() => prevDay !== null && handleJumpToDay(prevDay)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DFD3] bg-[#FBF9F4] text-[#3A3530] transition hover:border-[#C65B3B]/50 hover:text-[#C65B3B] disabled:opacity-35 disabled:hover:border-[#E5DFD3] disabled:hover:text-[#3A3530]"
              title="上一天"
              aria-label="上一天"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={nextDay === null}
              onClick={() => nextDay !== null && handleJumpToDay(nextDay)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DFD3] bg-[#FBF9F4] text-[#3A3530] transition hover:border-[#C65B3B]/50 hover:text-[#C65B3B] disabled:opacity-35 disabled:hover:border-[#E5DFD3] disabled:hover:text-[#3A3530]"
              title="下一天"
              aria-label="下一天"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Organic Split-Stage Layout: Sticky Map on Left + Reading Stream on Right */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {trip.mapData && (
          <div className="lg:col-span-5">
            <div className="h-[320px] lg:sticky lg:top-[132px] lg:h-[calc(100vh-156px)] lg:min-h-[480px]">
              <TripRouteMap
                trip={trip}
                selectedDay={selectedDay}
                onResetOverview={handleOverviewMode}
                onMapPickDay={handleJumpToDay}
              />
            </div>
          </div>
        )}

        {/* Right Reading Stream */}
        <div
          className={`space-y-6 ${
            trip.mapData ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          {trip.days.map((day) => {
            const photoCount = day.photos.length
            const isActiveDay = selectedDay === day.day

            return (
              <article
                key={day.day}
                id={`trip-day-${day.day}`}
                data-day={day.day}
                ref={(el) => {
                  dayArticleRefs.current[day.day] = el
                }}
                className={`card-editorial scroll-mt-36 rounded-2xl p-6 transition duration-300 sm:p-8 ${
                  isActiveDay
                    ? 'border-[#C65B3B]/45 ring-1 ring-[#C65B3B]/15'
                    : ''
                }`}
              >
                <div
                  onClick={() => {
                    overviewHoldDayRef.current = null
                    setSelectedDay(day.day)
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span
                      className={`tabular-nums rounded-full px-3 py-0.5 font-semibold transition ${
                        isActiveDay
                          ? 'bg-[#C65B3B] text-white'
                          : 'bg-[#EFEAE0] text-[#6E665C]'
                      }`}
                    >
                      Day {String(day.day).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums text-[#8E8579]">{day.date}</span>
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
                </div>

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
