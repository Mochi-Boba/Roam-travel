import { useCallback, useMemo, useState } from 'react'
import { Calendar, X } from 'lucide-react'
import { prefetchTripById } from '../content/trips'
import { CONTINENTS, COUNTRY_BY_CODE } from '../data/countries'
import type { ContinentId, CountryInfo, TripMeta } from '../types/travel'
import { getThumbSrc, preloadHeroImage } from '../utils/imageUrl'
import type { TravelStats } from '../utils/travelStats'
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
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-3)]">
              World Footprint
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[var(--ink-1)]">
              <span className="tabular-nums font-serif-editorial text-4xl font-bold tracking-tight">
                {stats.visitedSovereignCount}
              </span>
              <span className="tabular-nums text-base text-[var(--ink-3)]">
                / {stats.sovereignTotal} 个国家
              </span>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="tabular-nums text-sm font-medium text-[var(--ink-2)]">
                {stats.totalTripsCount} 趟旅程
              </span>
              <span className="text-[var(--border-strong)]">·</span>
              <span className="tabular-nums text-sm font-medium text-[var(--ink-2)]">
                {stats.totalDaysCount} 天
              </span>
            </div>
          </div>

          {/* 6 Continent Progress Bars (click to zoom map to continent) */}
          <div className="mt-6 space-y-1.5">
            {stats.continentBars.map((bar) => {
              const isFocused = focusedContinent === bar.id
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
                      ? 'bg-[var(--accent)]/12 ring-1 ring-[var(--accent)]/30'
                      : 'hover:bg-[var(--bg-subtle)]/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-medium ${
                        isFocused ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-2)]'
                      }`}
                    >
                      {bar.nameZh}{' '}
                      <span className="font-normal text-[var(--ink-4)]">{bar.nameEn}</span>
                    </span>
                    <span className="tabular-nums text-[var(--ink-3)]">
                      {bar.visited} / {bar.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-media)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                      style={{
                        width: `${bar.visited > 0 ? Math.max(4, bar.percent) : 0}%`,
                      }}
                    />
                  </div>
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
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-3)]">
              Travel Archive
            </div>
            <h2 className="mt-1 font-serif-editorial text-2xl font-bold text-[var(--ink-1)]">
              历年旅程
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCountryName && (
              <button
                type="button"
                onClick={onClearCountryFilter}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1 text-xs font-medium text-white transition hover:bg-[var(--accent-hover)]"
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
                    ? 'bg-[var(--inv-bg)] text-[var(--inv-fg)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--ink-3)] hover:text-[var(--ink-1)]'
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
                      ? 'bg-[var(--inv-bg)] text-[var(--inv-fg)]'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--ink-3)] hover:text-[var(--ink-1)]'
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>

            <span className="hidden text-[var(--border-strong)] sm:inline">|</span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedContinent('ALL')}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  selectedContinent === 'ALL'
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--ink-3)] hover:text-[var(--ink-1)]'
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
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--ink-3)] hover:text-[var(--ink-1)]'
                  }`}
                >
                  {c.nameZh}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 px-6 py-12 text-center text-sm text-[var(--ink-3)]">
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
                  className="card-editorial group flex flex-col overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/45"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-[var(--bg-media)]">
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
                    <div className="flex items-center gap-1.5 tabular-nums text-[11px] text-[var(--ink-4)]">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {trip.startDate} — {trip.endDate}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif-editorial text-xl font-bold text-[var(--ink-1)] transition group-hover:text-[var(--accent)]">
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
