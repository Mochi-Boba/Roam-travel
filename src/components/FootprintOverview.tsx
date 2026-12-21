import { useCallback, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { prefetchTripById } from '../content/trips'
import { CONTINENTS, COUNTRY_BY_CODE } from '../data/countries'
import type { ContinentId, CountryInfo, TripMeta } from '../types/travel'
import {
  getThumbSrc,
  getTripIllustrationSrc,
  preloadHeroImage,
} from '../utils/imageUrl'
import type { TravelStats } from '../utils/travelStats'
import {
  HandDrawnArrow,
  HandDrawnBrushBar,
  HandDrawnCalendarIcon,
  HandDrawnContinentIcon,
  HandDrawnDashedRule,
  HandDrawnFilterSep,
  HandDrawnNavCircle,
  HandDrawnNavCompassIcon,
  HandDrawnNumberHighlight,
  HandDrawnPinIcon,
  HandDrawnWorldStamp,
} from './HandDrawnAccents'
import { SmartImage } from './SmartImage'
import { WorldMapCard } from './WorldMapCard'

const ARCHIVE_ILLUSTRATION = './illustrations/archive-journals.webp'

const CARD_COUNTRY_SHORT_ZH: Record<string, string> = {
  AE: '阿联酋',
}

function formatCardTitle(title: string): string {
  return title.replace(/\s+(\d+)\s*日$/, '\u00A0$1\u00A0日')
}

interface FootprintOverviewProps {
  stats: TravelStats
  trips: TripMeta[]
  years: string[]
  countryFilter?: string | null
  onClearCountryFilter: () => void
  onOpenTrip: (tripId: string) => void
  onOpenTripsForCountry: (country: CountryInfo) => void
}

export function FootprintOverview({
  stats,
  trips,
  years,
  countryFilter,
  onClearCountryFilter,
  onOpenTrip,
  onOpenTripsForCountry,
}: FootprintOverviewProps) {
  const [selectedYear, setSelectedYear] = useState<string>('ALL')
  const [selectedContinent, setSelectedContinent] = useState<ContinentId | 'ALL'>('ALL')
  const [focusedContinent, setFocusedContinent] = useState<ContinentId | null>(null)

  const availableContinents = useMemo(() => {
    const ids = new Set<ContinentId>()
    for (const trip of trips) {
      for (const code of trip.countryCodes) {
        const cont = COUNTRY_BY_CODE[code]?.continent
        if (cont) ids.add(cont)
      }
    }
    return CONTINENTS.filter((c) => ids.has(c.id))
  }, [trips])

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      if (countryFilter && !trip.countryCodes.includes(countryFilter)) {
        return false
      }
      if (selectedYear !== 'ALL' && !trip.startDate.startsWith(selectedYear)) {
        return false
      }
      if (selectedContinent !== 'ALL') {
        const matchesContinent = trip.countryCodes.some(
          (code) => COUNTRY_BY_CODE[code]?.continent === selectedContinent
        )
        if (!matchesContinent) return false
      }
      return true
    })
  }, [trips, countryFilter, selectedYear, selectedContinent])

  const activeCountryName = countryFilter
    ? COUNTRY_BY_CODE[countryFilter]?.nameZh ?? countryFilter
    : null

  const exploredPercentLabel = `${(
    (stats.visitedSovereignCount / stats.sovereignTotal) *
    100
  ).toFixed(1)}%`

  const handleClearContinentFocus = useCallback(() => {
    setFocusedContinent(null)
  }, [])

  const prefetchTrip = (trip: TripMeta) => {
    void import('./TripDetailView')
    prefetchTripById(trip.id)
    preloadHeroImage(trip.heroCover, trip.cover)
  }

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-7 sm:px-8 sm:pt-9">
      {/* Upper 2-card Bento Grid: Stats + Continent Bars on Left, World Map on Right */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Stats Card */}
        <div className="card-editorial flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
                  World Footprint
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-[#1E1B18]">
                  <span className="relative inline-block">
                    <HandDrawnNumberHighlight className="pointer-events-none absolute -inset-x-1 bottom-0.5 h-3.5 w-[calc(100%+8px)]" />
                    <span className="relative tabular-nums font-serif-editorial text-4xl font-bold tracking-tight sm:text-[42px]">
                      {stats.visitedSovereignCount}
                    </span>
                  </span>
                  <span className="tabular-nums text-base text-[#6E665C]">
                    / {stats.sovereignTotal} 个国家
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-2 text-xs text-[#6E665C]">
                  <span className="tabular-nums font-medium text-[#3A3530]">
                    {stats.totalTripsCount} 趟旅程
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#C65B3B]/65" aria-hidden="true" />
                  <span className="tabular-nums font-medium text-[#3A3530]">
                    {stats.totalDaysCount} 天
                  </span>
                </div>
              </div>

              <HandDrawnWorldStamp
                percentLabel={exploredPercentLabel}
                className="h-[74px] w-[74px] shrink-0 select-none sm:h-[82px] sm:w-[82px]"
              />
            </div>

            <HandDrawnDashedRule className="my-4 h-2 w-full" />
          </div>

          {/* 6 Continent Progress Bars (click to zoom map to continent) */}
          <div className="space-y-1">
            {stats.continentBars.map((bar) => {
              const isFocused = focusedContinent === bar.id
              const isEmpty = bar.visited === 0
              return (
                <button
                  key={bar.id}
                  type="button"
                  onClick={() =>
                    setFocusedContinent((prev) => (prev === bar.id ? null : bar.id))
                  }
                  aria-pressed={isFocused}
                  className={`block w-full rounded-xl px-2.5 py-1.5 text-left transition ${
                    isFocused
                      ? 'bg-[#C65B3B]/8 ring-1 ring-[#C65B3B]/25'
                      : 'hover:bg-[#EFEAE0]/65'
                  } ${isEmpty && !isFocused ? 'opacity-60 hover:opacity-100' : ''}`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        isFocused ? 'text-[#9A4026]' : 'text-[#3A3530]'
                      }`}
                    >
                      <HandDrawnContinentIcon
                        continent={bar.id}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isFocused ? 'text-[#C65B3B]' : 'text-[#8E8579]'
                        }`}
                      />
                      <span>
                        {bar.nameZh}{' '}
                        <span className="font-normal text-[#8E8579]">{bar.nameEn}</span>
                      </span>
                    </span>
                    <span className="tabular-nums text-[#6E665C]">
                      {bar.visited} / {bar.total}
                    </span>
                  </div>
                  <HandDrawnBrushBar
                    percent={bar.visited > 0 ? bar.percent : 0}
                    active={isFocused}
                  />
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Interactive World Map Card */}
        <div className="lg:col-span-7">
          <WorldMapCard
            visitedCodeSet={stats.visitedCodeSet}
            tripsByCountry={stats.tripsByCountry}
            focusedContinent={focusedContinent}
            onClearContinentFocus={handleClearContinentFocus}
            onSelectVisitedCountry={onOpenTripsForCountry}
          />
        </div>
      </section>

      {/* Unified Trips Grid */}
      <section id="trips-section" className="mt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-end justify-between gap-4 lg:justify-start lg:gap-5">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
                Travel Archive
              </div>
              <div className="mt-1 flex items-baseline">
                <h2 className="font-serif-editorial text-2xl font-bold text-[#1E1B18]">
                  历年旅程
                </h2>
                <span
                  key={filteredTrips.length}
                  className="count-pop ml-2 tabular-nums text-sm text-[#8E8579]"
                >
                  {filteredTrips.length === trips.length
                    ? `${trips.length} 趟`
                    : `${filteredTrips.length} / ${trips.length} 趟`}
                </span>
              </div>
            </div>

            <img
              src={ARCHIVE_ILLUSTRATION}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="hidden h-14 w-auto select-none mix-blend-multiply sm:block lg:h-16"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-3">
            {activeCountryName && (
              <button
                type="button"
                onClick={onClearCountryFilter}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-[#C65B3B] px-3.5 py-1 text-xs font-medium text-white transition hover:bg-[#B04C2E] lg:self-auto"
              >
                <span>目的地：{activeCountryName}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            <div className="filter-scroll flex items-center gap-0.5 overflow-x-auto whitespace-nowrap px-1 py-1.5">
              <span className="mr-1.5 inline-flex shrink-0 items-center gap-1 text-[10px] font-medium tracking-[0.18em] text-[#9A9082]">
                <HandDrawnCalendarIcon className="h-3.5 w-3.5" />
                年份
              </span>
              <button
                type="button"
                aria-pressed={selectedYear === 'ALL'}
                onClick={() => setSelectedYear('ALL')}
                className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] transition ${
                  selectedYear === 'ALL'
                    ? 'font-semibold text-[#1E1B18]'
                    : 'text-[#8E8579] hover:text-[#3A3530]'
                }`}
              >
                <span className="relative">全部年份</span>
                {selectedYear === 'ALL' && (
                  <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                )}
              </button>
              {years.map((year) => {
                const active = selectedYear === year
                return (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedYear(year)}
                    className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] tabular-nums transition ${
                      active
                        ? 'font-semibold text-[#1E1B18]'
                        : 'text-[#8E8579] hover:text-[#3A3530]'
                    }`}
                  >
                    <span className="relative">{year}</span>
                    {active && (
                      <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                    )}
                  </button>
                )
              })}
            </div>

            <HandDrawnFilterSep className="hidden h-4 w-2 shrink-0 text-[#C8BFB0] lg:inline-block" />

            <div className="filter-scroll flex items-center gap-0.5 overflow-x-auto whitespace-nowrap px-1 py-1.5">
              <span className="mr-1.5 inline-flex shrink-0 items-center gap-1 text-[10px] font-medium tracking-[0.18em] text-[#9A9082]">
                <HandDrawnNavCompassIcon className="h-3.5 w-3.5" />
                大洲
              </span>
              <button
                type="button"
                aria-pressed={selectedContinent === 'ALL'}
                onClick={() => setSelectedContinent('ALL')}
                className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] transition ${
                  selectedContinent === 'ALL'
                    ? 'font-semibold text-[#1E1B18]'
                    : 'text-[#8E8579] hover:text-[#3A3530]'
                }`}
              >
                <span className="relative">全部大洲</span>
                {selectedContinent === 'ALL' && (
                  <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                )}
              </button>
              {availableContinents.map((c) => {
                const active = selectedContinent === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedContinent(c.id)}
                    className={`relative shrink-0 px-2.5 py-1 font-serif-editorial text-[13px] transition ${
                      active
                        ? 'font-semibold text-[#1E1B18]'
                        : 'text-[#8E8579] hover:text-[#3A3530]'
                    }`}
                  >
                    <span className="relative">{c.nameZh}</span>
                    {active && (
                      <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <HandDrawnDashedRule className="mt-4 h-2 w-full" />

        {filteredTrips.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D8D0C2] bg-[#FBF9F4]/60 px-6 py-10 text-center text-sm text-[#6E665C]">
            <img
              src="./illustrations/empty-state-search.webp"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="mx-auto mb-3 h-28 w-auto select-none mix-blend-multiply sm:h-32"
            />
            当前筛选条件下暂无对应的旅程记录。
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredTrips.map((trip, idx) => {
              const countriesText = trip.countryCodes
                .map((c) => CARD_COUNTRY_SHORT_ZH[c] ?? COUNTRY_BY_CODE[c]?.nameZh ?? c)
                .join(' · ')
              const illustrationSrc = getTripIllustrationSrc(trip.id)

              return (
                <button
                  key={trip.id}
                  type="button"
                  onMouseEnter={() => prefetchTrip(trip)}
                  onFocus={() => prefetchTrip(trip)}
                  onClick={() => onOpenTrip(trip.id)}
                  className="card-editorial group flex flex-col overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C65B3B]/45"
                >
                  <div className="p-2.5 pb-0">
                    <div className="relative h-48 w-full overflow-hidden rounded-xl bg-[#EAE3D7] sm:h-52">
                      <SmartImage
                        src={trip.cardCover ?? getThumbSrc(trip.cover)}
                        fallbackSrc={getThumbSrc(trip.cover)}
                        alt={trip.title}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        fetchPriority={idx < 3 ? 'high' : undefined}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-3 top-3 rounded-full border border-[#E5DFD3]/90 bg-[#FBF9F4]/92 px-2.5 py-0.5 text-[11px] font-medium text-[#3A3530] shadow-xs backdrop-blur-sm">
                        {trip.seasonLabel} · {trip.daysCount} 天
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between px-4 pb-3.5 pt-3.5 sm:px-5 sm:pb-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums text-[#8E8579]">
                          <HandDrawnCalendarIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {trip.startDate} — {trip.endDate}
                          </span>
                        </span>
                        <span className="inline-flex min-w-0 items-center gap-1 font-medium text-[#9A4026]">
                          <HandDrawnPinIcon className="h-3 w-3 shrink-0" />
                          <span className="truncate">{countriesText}</span>
                        </span>
                      </div>

                      <div className="mt-2 flex items-start justify-between gap-2">
                        <h3 className="font-serif-editorial text-[18px] font-bold leading-snug text-[#1E1B18] [text-wrap:balance] transition group-hover:text-[#C65B3B] sm:text-[19px]">
                          {formatCardTitle(trip.title)}
                        </h3>
                        <HandDrawnArrow
                          direction="right"
                          className="mt-1 h-4 w-4 shrink-0 text-[#C65B3B] opacity-0 transition duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </div>
                    </div>

                    {illustrationSrc && (
                      <div className="mt-3 flex justify-center border-t border-dashed border-[#E8E1D5]/90 pt-2.5">
                        <img
                          src={illustrationSrc}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-auto max-w-full select-none object-contain opacity-80 mix-blend-multiply transition duration-300 group-hover:opacity-100 sm:h-16"
                        />
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
