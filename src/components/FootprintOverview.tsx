import { useCallback, useMemo, useState } from 'react'
import { Calendar, X } from 'lucide-react'
import { prefetchTripById } from '../content/trips'
import { CONTINENTS, COUNTRY_BY_CODE } from '../data/countries'
import type { ContinentId, CountryInfo, TripMeta } from '../types/travel'
import { getThumbSrc, preloadHeroImage } from '../utils/imageUrl'
import type { TravelStats } from '../utils/travelStats'
import {
  HandDrawnBrushBar,
  HandDrawnContinentIcon,
  HandDrawnDashedRule,
  HandDrawnFilterSep,
  HandDrawnNumberHighlight,
  HandDrawnWorldStamp,
} from './HandDrawnAccents'
import { SmartImage } from './SmartImage'
import { WorldMapCard } from './WorldMapCard'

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

  const visitedCountriesByContinent = useMemo(() => {
    const map: Record<ContinentId, CountryInfo[]> = {
      asia: [],
      europe: [],
      north_america: [],
      south_america: [],
      africa: [],
      oceania: [],
    }
    for (const code of stats.visitedCodeSet) {
      const info = COUNTRY_BY_CODE[code]
      if (info) map[info.continent].push(info)
    }
    for (const key of Object.keys(map) as ContinentId[]) {
      map[key].sort((a, b) => {
        const aHas = (stats.tripsByCountry.get(a.code)?.length ?? 0) > 0 ? 1 : 0
        const bHas = (stats.tripsByCountry.get(b.code)?.length ?? 0) > 0 ? 1 : 0
        if (aHas !== bHas) return bHas - aHas
        return a.nameZh.localeCompare(b.nameZh, 'zh-CN')
      })
    }
    return map
  }, [stats.visitedCodeSet, stats.tripsByCountry])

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

          {/* 6 Continent Progress Bars (click to zoom map & reveal country chips) */}
          <div className="space-y-1">
            {stats.continentBars.map((bar) => {
              const isFocused = focusedContinent === bar.id
              const isEmpty = bar.visited === 0
              const countries = visitedCountriesByContinent[bar.id]
              return (
                <div
                  key={bar.id}
                  className={`rounded-xl px-2.5 py-1.5 transition ${
                    isFocused
                      ? 'bg-[#C65B3B]/8 ring-1 ring-[#C65B3B]/25'
                      : 'hover:bg-[#EFEAE0]/65'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setFocusedContinent((prev) => (prev === bar.id ? null : bar.id))
                    }
                    aria-pressed={isFocused}
                    className={`block w-full text-left transition ${
                      isEmpty && !isFocused ? 'opacity-60 hover:opacity-100' : ''
                    }`}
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

                  {isFocused && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[#E5DFD3]/70 pt-2">
                      {countries.length > 0 ? (
                        countries.map((country) => {
                          const hasTrips =
                            (stats.tripsByCountry.get(country.code)?.length ?? 0) > 0
                          if (hasTrips) {
                            return (
                              <button
                                key={country.code}
                                type="button"
                                onClick={() => onOpenTripsForCountry(country)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D9C9] bg-[#FBF9F4] px-2.5 py-0.5 text-[11px] font-medium text-[#3A3530] transition hover:border-[#C65B3B]/55 hover:text-[#C65B3B]"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-[#C65B3B]" />
                                <span>{country.nameZh}</span>
                              </button>
                            )
                          }
                          return (
                            <span
                              key={country.code}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E1D5] bg-[#F6F3EC]/80 px-2.5 py-0.5 text-[11px] text-[#6E665C]"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B8AFA0]" />
                              <span>
                                {country.nameZh}
                                {country.code === 'CN' ? ' · 居住地' : ''}
                              </span>
                            </span>
                          )
                        })
                      ) : (
                        <span className="text-[11px] text-[#8E8579]">
                          尚未踏足这片大洲，留待下一程
                        </span>
                      )}
                    </div>
                  )}
                </div>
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
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5DFD3] pb-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
              Travel Archive
            </div>
            <h2 className="mt-1 font-serif-editorial text-2xl font-bold text-[#1E1B18]">
              历年旅程
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCountryName && (
              <button
                type="button"
                onClick={onClearCountryFilter}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C65B3B] px-3.5 py-1 text-xs font-medium text-white transition hover:bg-[#B04C2E]"
              >
                <span>目的地：{activeCountryName}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedYear('ALL')}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  selectedYear === 'ALL'
                    ? 'bg-[#1E1B18] text-[#F6F3EC]'
                    : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                全部年份
              </button>
              {years.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => setSelectedYear(year)}
                  className={`tabular-nums rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    selectedYear === year
                      ? 'bg-[#1E1B18] text-[#F6F3EC]'
                      : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:text-[#1E1B18]'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>

            <HandDrawnFilterSep className="hidden h-4 w-2 text-[#C8BFB0] sm:inline-block" />

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedContinent('ALL')}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  selectedContinent === 'ALL'
                    ? 'bg-[#C65B3B] text-white'
                    : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                全部大洲
              </button>
              {availableContinents.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedContinent(c.id)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    selectedContinent === c.id
                      ? 'bg-[#C65B3B] text-white'
                      : 'border border-[#E5DFD3] bg-[#FBF9F4] text-[#6E665C] hover:text-[#1E1B18]'
                  }`}
                >
                  {c.nameZh}
                </button>
              ))}
            </div>
          </div>
        </div>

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
                .map((c) => COUNTRY_BY_CODE[c]?.nameZh ?? c)
                .join(' · ')

              return (
                <button
                  key={trip.id}
                  type="button"
                  onMouseEnter={() => prefetchTrip(trip)}
                  onFocus={() => prefetchTrip(trip)}
                  onClick={() => onOpenTrip(trip.id)}
                  className="card-editorial group flex flex-col overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C65B3B]/45"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-[#EAE3D7]">
                    <SmartImage
                      src={trip.cardCover ?? getThumbSrc(trip.cover)}
                      fallbackSrc={getThumbSrc(trip.cover)}
                      alt={trip.title}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      fetchPriority={idx < 3 ? 'high' : undefined}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute left-4 top-4 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                      {trip.seasonLabel} · {trip.daysCount} 天
                    </div>
                    <div className="absolute inset-x-4 bottom-3.5 text-xs font-medium text-white/90">
                      {countriesText}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-1.5 tabular-nums text-[11px] text-[#8E8579]">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {trip.startDate} — {trip.endDate}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif-editorial text-xl font-bold text-[#1E1B18] transition group-hover:text-[#C65B3B]">
                      {trip.title}
                    </h3>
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
