import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  List,
  Map as MapIcon,
  X,
} from 'lucide-react'
import { TRIP_METAS, prefetchTripById } from '../content/trips'
import { COUNTRY_BY_CODE } from '../data/countries'
import type { TravelTrip, TripDay } from '../types/travel'
import {
  getHeroSmSrc,
  getThumbSrc,
  getTripIllustrationSrc,
  preloadHeroImage,
} from '../utils/imageUrl'
import { buildTripSightPhotoIndex } from '../utils/sightPhotoMatch'
import { EditorialPhotoGrid } from './EditorialPhotoGrid'
import {
  HandDrawnArrow,
  HandDrawnCalendarIcon,
  HandDrawnHeaderRule,
  HandDrawnNavCircle,
  HandDrawnZoomFrame,
} from './HandDrawnAccents'
import { HandDrawnDivider, HandDrawnTransportIcon } from './TripHandDrawnIcons'
import { HotelBadge } from './HotelBadge'
import type { LightboxInput } from './PhotoLightbox'
import { SmartImage } from './SmartImage'
import { TripRouteMap } from './TripRouteMap'

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

interface TripDetailViewProps {
  trip: TravelTrip | null
  initialDay?: number
  onBack: () => void
  onOpenTrip: (tripId: string, dayNumber?: number) => void
  onOpenLightbox: (input: LightboxInput) => void
}

export function TripDetailView({
  trip,
  initialDay,
  onBack,
  onOpenTrip,
  onOpenLightbox,
}: TripDetailViewProps) {
  const isDesktop = useIsDesktop()
  const resolvedInitialDay = useMemo(() => {
    if (!trip || !initialDay) return null
    return trip.days.some((d) => d.day === initialDay) ? initialDay : null
  }, [trip, initialDay])

  const [selectedDay, setSelectedDay] = useState<number | null>(
    resolvedInitialDay ?? (trip?.mapData ? null : (trip?.days[0]?.day ?? null))
  )
  const [mobileMapOpen, setMobileMapOpen] = useState(false)
  const [mobileMapEverOpened, setMobileMapEverOpened] = useState(false)
  const [outlineOpen, setOutlineOpen] = useState(false)
  const [hoveredSightId, setHoveredSightId] = useState<string | null>(null)
  const [focusedSightRequest, setFocusedSightRequest] = useState<{
    sightId: string
    seq: number
  } | null>(null)

  const heroRef = useRef<HTMLDivElement | null>(null)
  const outlineRef = useRef<HTMLDivElement | null>(null)
  const dayBarRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const dayArticleRefs = useRef<Record<number, HTMLElement | null>>({})
  const currentObservedDayRef = useRef<number | null>(null)
  const overviewHoldDayRef = useRef<number | null>(null)
  const programmaticScrollUntilRef = useRef<number>(0)

  const sightPhotoIndex = useMemo(
    () => (trip ? buildTripSightPhotoIndex(trip) : null),
    [trip]
  )

  const { prevTrip, nextTrip } = useMemo(() => {
    if (!trip) return { prevTrip: null, nextTrip: null }
    const idx = TRIP_METAS.findIndex((m) => m.id === trip.id)
    if (idx === -1) return { prevTrip: null, nextTrip: null }
    return {
      prevTrip: idx > 0 ? TRIP_METAS[idx - 1] : null,
      nextTrip: idx < TRIP_METAS.length - 1 ? TRIP_METAS[idx + 1] : null,
    }
  }, [trip])

  // Reset when switching trips or navigating with a deep-link day
  useEffect(() => {
    const firstDay = trip?.days[0]?.day ?? null
    setMobileMapOpen(false)
    setMobileMapEverOpened(false)
    setOutlineOpen(false)
    setHoveredSightId(null)
    setFocusedSightRequest(null)
    overviewHoldDayRef.current = null

    if (resolvedInitialDay !== null) {
      setSelectedDay(resolvedInitialDay)
      currentObservedDayRef.current = resolvedInitialDay
      programmaticScrollUntilRef.current = Date.now() + 900
      const rafId = window.requestAnimationFrame(() => {
        dayArticleRefs.current[resolvedInitialDay]?.scrollIntoView({
          behavior: 'auto',
          block: 'start',
        })
      })
  return () => window.cancelAnimationFrame(rafId)
    }

    setSelectedDay(trip?.mapData ? null : firstDay)
    currentObservedDayRef.current = null
    programmaticScrollUntilRef.current = 0
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [trip?.id, trip?.mapData, resolvedInitialDay])

  // Lock page scroll while mobile map sheet is open
  useEffect(() => {
    if (!mobileMapOpen || isDesktop) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [mobileMapOpen, isDesktop])

  // Keep active Day pill visible in horizontal scroll bar
  useEffect(() => {
    if (selectedDay === null) return
    const btn = dayBarRefs.current[selectedDay]
    if (btn) {
      btn.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
    }
  }, [selectedDay])

  // Scroll-position sync: top hero keeps overview mode, scrolling into Day 01+ syncs map immediately
  useEffect(() => {
    if (!trip || trip.days.length === 0) return

    let rafId: number | null = null

    const syncWithScroll = () => {
      rafId = null
      if (Date.now() < programmaticScrollUntilRef.current) return

      const heroRect = heroRef.current?.getBoundingClientRect()
      if (
        trip.mapData &&
        heroRect &&
        heroRect.bottom > 220 &&
        window.scrollY < 140
      ) {
        overviewHoldDayRef.current = null
        currentObservedDayRef.current = null
        setSelectedDay(null)
        return
      }

      let visibleDay = trip.days[0].day
      for (const d of trip.days) {
        const el = dayArticleRefs.current[d.day]
        if (el && el.getBoundingClientRect().top <= 240) {
          visibleDay = d.day
        }
      }

      currentObservedDayRef.current = visibleDay

      if (overviewHoldDayRef.current !== null) {
        if (visibleDay === overviewHoldDayRef.current) {
          return
        }
        overviewHoldDayRef.current = null
      }

      setSelectedDay(visibleDay)
    }

    const onScrollOrResize = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(syncWithScroll)
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })

  return () => {
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
    }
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

  const handleOpenMobileMap = useCallback(() => {
    setMobileMapEverOpened(true)
    setMobileMapOpen(true)
  }, [])

  const handleMobileMapPickDay = useCallback(
    (day: number) => {
      setMobileMapOpen(false)
      handleJumpToDay(day)
    },
    [handleJumpToDay]
  )

  const handleLocatePhotoSight = useCallback(
    (dayNumber: number, sightId: string) => {
      overviewHoldDayRef.current = null
      setSelectedDay(dayNumber)
      currentObservedDayRef.current = dayNumber
      if (!isDesktop) {
        setMobileMapEverOpened(true)
        setMobileMapOpen(true)
      }
      setFocusedSightRequest((prev) => ({
        sightId,
        seq: (prev?.seq ?? 0) + 1,
      }))
    },
    [isDesktop]
  )

  const handleOpenSightPhoto = useCallback(
    (day: TripDay, photoIndex: number) => {
      if (!trip) return
      onOpenLightbox({
        photos: day.photos.map((p) => ({
          src: p.src,
          thumbSrc: getThumbSrc(p.src),
          caption: p.caption || day.title,
          location: p.location || day.stops?.[0] || '',
          date: day.date,
          dayNumber: day.day,
          tripId: trip.id,
          tripTitle: trip.title,
        })),
        initialIndex: photoIndex,
      })
    },
    [trip, onOpenLightbox]
  )

  const handleMobileOpenSightPhoto = useCallback(
    (day: TripDay, idx: number) => {
      setMobileMapOpen(false)
      handleOpenSightPhoto(day, idx)
    },
    [handleOpenSightPhoto]
  )

  // Close itinerary outline on Escape or outside click
  useEffect(() => {
    if (!outlineOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOutlineOpen(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (outlineRef.current && !outlineRef.current.contains(e.target as Node)) {
        setOutlineOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [outlineOpen])

  if (!trip) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-16 text-center sm:px-8">
        <img
          src="./illustrations/empty-state-search.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="mx-auto mb-3 h-28 w-auto select-none mix-blend-multiply sm:h-32"
        />
        <p className="text-sm text-[#6E665C]">没有找到这趟旅程的记录。</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E1B18] px-4 py-2 text-xs font-medium text-[#F6F3EC]"
        >
          <HandDrawnArrow direction="left" className="h-3.5 w-3.5" />
          返回足迹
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

  const heroSmSrc = getHeroSmSrc(trip.heroCover)
  const tripIllustrationSrc = getTripIllustrationSrc(trip.id)

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-6 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="group inline-flex items-center gap-1.5 font-serif-editorial text-xs font-medium text-[#6E665C] transition hover:text-[#C65B3B]"
      >
        <HandDrawnArrow
          direction="left"
          className="h-4 w-4 transition group-hover:-translate-x-0.5"
        />
        <span>返回足迹</span>
      </button>

      {/* Compact Editorial Hero Banner */}
      <div
        ref={heroRef}
        className="relative mt-3.5 h-60 overflow-hidden rounded-3xl border border-[#E5DFD3] bg-[#EAE3D7] sm:h-[340px] lg:h-[405px]"
      >
        <SmartImage
          src={trip.heroCover || trip.cover}
          srcSet={
            heroSmSrc && trip.heroCover
              ? `${heroSmSrc} 1920w, ${trip.heroCover} 2880w`
              : undefined
          }
          sizes="(max-width: 1360px) 100vw, 1296px"
          fallbackSrc={trip.heroCover ? trip.cover : undefined}
          alt={trip.title}
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/28 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/95 [text-shadow:0_1px_6px_rgba(0,0,0,0.65)]">
            <span className="rounded-full bg-[#C65B3B] px-3 py-0.5 font-medium text-white shadow-xs">
              {countriesText}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
              <HandDrawnCalendarIcon className="h-3.5 w-3.5" />
              {trip.startDate} — {trip.endDate} · {trip.daysCount} 天
            </span>
          </div>

          <h1 className="mt-2.5 font-serif-editorial text-2xl font-bold text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.48)] sm:text-3xl lg:text-[34px]">
            {trip.title}
          </h1>
        </div>
      </div>

      {/* Single Unified Sticky Day Switcher Bar + Itinerary Outline Popover */}
      <div
        ref={outlineRef}
        className="sticky top-16 z-20 -mx-5 mt-5 bg-[#F6F3EC]/92 px-5 py-2.5 backdrop-blur-md sm:-mx-8 sm:px-8"
      >
        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="filter-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap px-1 py-1.5">
            {trip.mapData && (
              <button
                type="button"
                aria-pressed={selectedDay === null}
                onClick={handleOverviewMode}
                className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] transition ${
                  selectedDay === null
                    ? 'font-semibold text-[#1E1B18]'
                    : 'text-[#8E8579] hover:text-[#3A3530]'
                }`}
              >
                <span className="relative">全景</span>
                {selectedDay === null && (
                  <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                )}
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
                  aria-pressed={isSelected}
                  title={`${d.date} · ${d.title}`}
                  onClick={() => handleJumpToDay(d.day)}
                  className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] tabular-nums transition ${
                    isSelected
                      ? 'font-semibold text-[#1E1B18]'
                      : 'text-[#8E8579] hover:text-[#3A3530]'
                  }`}
                >
                  <span className="relative">
                    Day {String(d.day).padStart(2, '0')}
                  </span>
                  {isSelected && (
                    <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                  )}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setOutlineOpen((prev) => !prev)}
            aria-expanded={outlineOpen}
            aria-label="打开行程目录"
            title="行程目录"
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
              outlineOpen
                ? 'bg-[#C65B3B] text-white'
                : 'bg-[#FBF9F4]/92 text-[#3A3530] hover:bg-[#F6F3EC] hover:text-[#C65B3B]'
            }`}
          >
            {!outlineOpen && (
              <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
            )}
            <List className="relative h-4 w-4" />
          </button>

          {trip.mapData && (
            <button
              type="button"
              onClick={handleOpenMobileMap}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E5DFD3] bg-[#FBF9F4] px-3 py-1.5 text-xs font-medium text-[#1E1B18] shadow-sm transition hover:border-[#C65B3B]/45 hover:text-[#C65B3B] lg:hidden"
              aria-label="打开路线地图"
            >
              <MapIcon className="h-3.5 w-3.5 text-[#C65B3B]" />
              <span>地图</span>
            </button>
          )}

          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
            <button
              type="button"
              disabled={prevDay === null}
              onClick={() => prevDay !== null && handleJumpToDay(prevDay)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF9F4]/92 text-[#3A3530] transition hover:bg-[#F6F3EC] hover:text-[#C65B3B] disabled:opacity-35"
              title="上一天"
              aria-label="上一天"
            >
              <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
              <HandDrawnArrow direction="left" className="relative h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={nextDay === null}
              onClick={() => nextDay !== null && handleJumpToDay(nextDay)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF9F4]/92 text-[#3A3530] transition hover:bg-[#F6F3EC] hover:text-[#C65B3B] disabled:opacity-35"
              title="下一天"
              aria-label="下一天"
            >
              <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
              <HandDrawnArrow direction="right" className="relative h-4 w-4" />
            </button>
          </div>
        </div>

        <HandDrawnHeaderRule className="pointer-events-none absolute inset-x-0 bottom-0 h-[5px] w-full" />

        {outlineOpen && (
          <div
            role="menu"
            aria-label="行程目录"
            className="absolute left-5 right-5 top-full z-30 mt-2 max-h-[65vh] overflow-y-auto rounded-2xl border border-[#E5DFD3] bg-[#FBF9F4] p-2 shadow-xl sm:left-auto sm:right-8 sm:w-[400px]"
          >
            {trip.mapData && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOutlineOpen(false)
                  handleOverviewMode()
                }}
                className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  selectedDay === null
                    ? 'bg-[#1E1B18] text-[#F6F3EC]'
                    : 'text-[#3A3530] hover:bg-[#EFEAE0]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>全景路线</span>
                </span>
                <span className="tabular-nums opacity-75">{trip.daysCount} 天</span>
              </button>
            )}

            <div className="space-y-0.5">
              {trip.days.map((d) => {
                const isSelected = selectedDay === d.day
                const stopsHint = d.stops?.slice(0, 3).join(' · ')
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOutlineOpen(false)
                      handleJumpToDay(d.day)
                    }}
                    className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      isSelected
                        ? 'bg-[#C65B3B]/12 ring-1 ring-[#C65B3B]/25'
                        : 'hover:bg-[#EFEAE0]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`tabular-nums shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isSelected
                              ? 'bg-[#C65B3B] text-white'
                              : 'bg-[#EFEAE0] text-[#6E665C]'
                          }`}
                        >
                          Day {String(d.day).padStart(2, '0')}
                        </span>
                        <span className="tabular-nums text-[11px] text-[#8E8579]">
                          {d.date}
                        </span>
                      </div>
                      <div
                        className={`mt-1 truncate text-xs font-semibold ${
                          isSelected ? 'text-[#9A4026]' : 'text-[#1E1B18]'
                        }`}
                      >
                        {d.title}
                      </div>
                      {stopsHint && (
                        <div className="mt-0.5 truncate text-[11px] text-[#8E8579]">
                          {stopsHint}
                        </div>
                      )}
                    </div>
                    <span className="tabular-nums mt-0.5 shrink-0 text-[11px] text-[#8E8579]">
                      {d.photos.length} 图
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Organic Split-Stage Layout: Sticky Map on Left (Desktop) + Reading Stream */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {trip.mapData && isDesktop && (
          <div className="lg:col-span-5">
            <div className="h-[320px] lg:sticky lg:top-[132px] lg:h-[calc(100vh-156px)] lg:min-h-[480px]">
              <TripRouteMap
                trip={trip}
                selectedDay={selectedDay}
                photoBySightId={sightPhotoIndex?.photoBySightId}
                hoveredSightId={hoveredSightId}
                focusedSightRequest={focusedSightRequest}
                onResetOverview={handleOverviewMode}
                onMapPickDay={handleJumpToDay}
                onOpenSightPhoto={handleOpenSightPhoto}
              />
            </div>
          </div>
        )}

        {/* Right Reading Stream */}
        <div
          className={`space-y-6 ${
            trip.mapData && isDesktop ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          {tripIllustrationSrc && (
            <div className="flex justify-center px-2 pt-0.5 -mb-3">
              <img
                src={tripIllustrationSrc}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                className="max-h-[186px] w-auto max-w-full select-none object-contain mix-blend-multiply sm:max-h-[214px]"
              />
            </div>
          )}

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
                      className={`tabular-nums rounded-full border border-dashed px-3 py-0.5 font-serif-editorial transition ${
                        isActiveDay
                          ? 'border-[#C65B3B]/75 bg-[#C65B3B]/10 font-semibold text-[#9A4026]'
                          : 'border-[#D8D0C2] bg-[#F6F3EC] font-medium text-[#6E665C]'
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
                          <HandDrawnTransportIcon
                            transport={day.transport}
                            className="h-[18px] w-[18px] shrink-0"
                          />
                          <span>{day.transport}</span>
                        </span>
                      )}
                      {day.hotel && <HotelBadge name={day.hotel} />}
                    </div>
                  )}
                </div>

                <HandDrawnDivider className="mt-4" />

                {/* Reflection Note */}
                <p className="mt-3.5 whitespace-pre-line text-sm leading-7 text-[#3A3530] sm:text-[15px] sm:leading-8">
                  {day.note}
                </p>

                {/* Compact Editorial Photo Spread */}
                {photoCount > 0 && (
                  <EditorialPhotoGrid
                    photos={day.photos}
                    day={day}
                    trip={trip}
                    sightByPhotoKey={sightPhotoIndex?.sightByPhotoKey}
                    onHoverPhotoSight={setHoveredSightId}
                    onLocatePhotoSight={trip.mapData ? handleLocatePhotoSight : undefined}
                    onOpenLightbox={onOpenLightbox}
                  />
                )}
              </article>
            )
          })}
        </div>
      </div>

      {/* End-of-Trip Hand-Drawn Trail Vignette */}
      <div className="my-10 flex justify-center">
        <img
          src="./illustrations/end-of-trip-trail.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="h-auto w-full max-w-[360px] select-none mix-blend-multiply sm:max-w-[440px]"
        />
      </div>

      {/* Prev / Next Trip Navigation (left = older, right = newer) */}
      {(prevTrip || nextTrip) && (
        <nav
          aria-label="切换旅程"
          className="mt-4 grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2"
        >
          {nextTrip ? (
            <button
              type="button"
              onMouseEnter={() => {
                prefetchTripById(nextTrip.id)
                preloadHeroImage(nextTrip.heroCover, nextTrip.cover)
              }}
              onFocus={() => {
                prefetchTripById(nextTrip.id)
                preloadHeroImage(nextTrip.heroCover, nextTrip.cover)
              }}
              onClick={() => onOpenTrip(nextTrip.id)}
              className="card-editorial group flex items-center gap-3.5 rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[#C65B3B]/45 sm:p-4"
            >
              <HandDrawnArrow
                direction="left"
                className="h-5 w-5 shrink-0 text-[#8E8579] transition group-hover:-translate-x-0.5 group-hover:text-[#C65B3B]"
              />
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7]">
                <img
                  src={nextTrip.cardCover ?? getThumbSrc(nextTrip.cover)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[#8E8579]">
                  上一趟 · {nextTrip.seasonLabel}
                </div>
                <div className="mt-1 truncate font-serif-editorial text-base font-bold text-[#1E1B18] transition group-hover:text-[#C65B3B]">
                  {nextTrip.title}
                </div>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {prevTrip && (
            <button
              type="button"
              onMouseEnter={() => {
                prefetchTripById(prevTrip.id)
                preloadHeroImage(prevTrip.heroCover, prevTrip.cover)
              }}
              onFocus={() => {
                prefetchTripById(prevTrip.id)
                preloadHeroImage(prevTrip.heroCover, prevTrip.cover)
              }}
              onClick={() => onOpenTrip(prevTrip.id)}
              className="card-editorial group flex items-center justify-end gap-3.5 rounded-2xl p-3.5 text-right transition hover:-translate-y-0.5 hover:border-[#C65B3B]/45 sm:p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[#8E8579]">
                  下一趟 · {prevTrip.seasonLabel}
                </div>
                <div className="mt-1 truncate font-serif-editorial text-base font-bold text-[#1E1B18] transition group-hover:text-[#C65B3B]">
                  {prevTrip.title}
                </div>
              </div>
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7]">
                <img
                  src={prevTrip.cardCover ?? getThumbSrc(prevTrip.cover)}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <HandDrawnArrow
                direction="right"
                className="h-5 w-5 shrink-0 text-[#8E8579] transition group-hover:translate-x-0.5 group-hover:text-[#C65B3B]"
              />
            </button>
          )}
        </nav>
      )}

      {/* Keep-Alive Mobile Full-Screen Route Map Sheet */}
      {trip.mapData && !isDesktop && mobileMapEverOpened && (
        <div
          aria-hidden={!mobileMapOpen}
          className={`fixed inset-0 z-40 flex flex-col bg-[#F6F3EC] transition-opacity duration-200 lg:hidden ${
            mobileMapOpen
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none invisible opacity-0'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#E5DFD3] bg-[#FBF9F4] px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B18]">
              <MapIcon className="h-4 w-4 text-[#C65B3B]" />
              <span>
                路线地图 ·{' '}
                {selectedDay !== null
                  ? `Day ${String(selectedDay).padStart(2, '0')}`
                  : '全景'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMapOpen(false)}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD3] bg-[#F6F3EC] px-3 py-1 text-xs font-medium text-[#3A3530]"
            >
              <X className="h-3.5 w-3.5" />
              <span>关闭</span>
            </button>
          </div>
          <div className="flex-1 p-3">
            <TripRouteMap
              trip={trip}
              selectedDay={selectedDay}
              photoBySightId={sightPhotoIndex?.photoBySightId}
              hoveredSightId={hoveredSightId}
              focusedSightRequest={focusedSightRequest}
              isVisible={mobileMapOpen}
              onResetOverview={handleOverviewMode}
              onMapPickDay={handleMobileMapPickDay}
              onOpenSightPhoto={handleMobileOpenSightPhoto}
            />
          </div>
        </div>
      )}
    </div>
  )
}
