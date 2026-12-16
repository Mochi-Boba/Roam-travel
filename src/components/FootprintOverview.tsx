import { useMemo, useState } from 'react'
import { ArrowRight, Calendar, X } from 'lucide-react'
import { CONTINENTS, COUNTRY_BY_CODE } from '../data/countries'
import type { ContinentId, CountryInfo, TravelTrip } from '../types/travel'
import { getThumbSrc } from '../utils/imageUrl'
import type { TravelStats } from '../utils/travelStats'
import { SmartImage } from './SmartImage'
import { WorldMapCard } from './WorldMapCard'

interface FootprintOverviewProps {
  stats: TravelStats
  trips: TravelTrip[]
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

  const showFilterPills = years.length > 1 || availableContinents.length > 1

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-7 sm:px-8 sm:pt-9">
      {/* Upper 2-card Bento Grid: Stats + Continent Bars on Left, World Map on Right */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Stats Card */}
        <div className="card-editorial flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E665C]">
              World Footprint
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[#1E1B18]">
              <span className="tabular-nums font-serif-editorial text-4xl font-bold tracking-tight">
                {stats.visitedSovereignCount}
              </span>
              <span className="tabular-nums text-base text-[#6E665C]">
                / {stats.sovereignTotal} 个国家
              </span>
              <span className="text-[#C8BFB0]">·</span>
              <span className="tabular-nums text-sm font-medium text-[#3A3530]">
                {stats.totalTripsCount} 趟旅程
              </span>
              <span className="text-[#C8BFB0]">·</span>
              <span className="tabular-nums text-sm font-medium text-[#3A3530]">
                {stats.totalDaysCount} 天
              </span>
            </div>

            {stats.visitedTerritoryCount > 0 && (
              <p className="mt-1 text-xs text-[#6E665C]">
                另有 {stats.visitedTerritoryCount} 个地区已点亮
              </p>
            )}
          </div>

          {/* 6 Continent Progress Bars (Style B rhythm, Style A terracotta ink) */}
          <div className="mt-6 space-y-3">
            {stats.continentBars.map((bar) => (
              <div key={bar.id}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#3A3530]">
                    {bar.nameZh}{' '}
                    <span className="font-normal text-[#8E8579]">{bar.nameEn}</span>
                  </span>
                  <span className="tabular-nums text-[#6E665C]">
                    {bar.visited} / {bar.total}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE3D7]">
                  <div
                    className="h-full rounded-full bg-[#C65B3B] transition-all duration-500"
                    style={{
                      width: `${bar.visited > 0 ? Math.max(4, bar.percent) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Interactive World Map Card */}
        <div className="lg:col-span-7">
          <WorldMapCard
            visitedCodeSet={stats.visitedCodeSet}
            tripsByCountry={stats.tripsByCountry}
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

          {(activeCountryName || showFilterPills) && (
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

              {showFilterPills && (
                <>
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

                  <span className="hidden text-[#D6CFC2] sm:inline">|</span>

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
                </>
              )}
            </div>
          )}
        </div>

        {filteredTrips.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D8D0C2] bg-[#FBF9F4]/60 px-6 py-12 text-center text-sm text-[#6E665C]">
            当前筛选条件下暂无对应的旅程记录。
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredTrips.map((trip) => {
              const countriesText = trip.countryCodes
                .map((c) => COUNTRY_BY_CODE[c]?.nameZh ?? c)
                .join(' · ')

              return (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => onOpenTrip(trip.id)}
                  className="card-editorial group flex flex-col overflow-hidden rounded-2xl text-left transition duration-300 hover:-translate-y-0.5 hover:border-[#C65B3B]/45"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-[#EAE3D7]">
                    <SmartImage
                      src={getThumbSrc(trip.cover)}
                      fallbackSrc={trip.cover}
                      alt={trip.title}
                      loading="eager"
                      fetchPriority="high"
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

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-1.5 tabular-nums text-[11px] text-[#8E8579]">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {trip.startDate} — {trip.endDate}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-serif-editorial text-xl font-bold text-[#1E1B18] transition group-hover:text-[#C65B3B]">
                        {trip.title}
                      </h3>
                      {trip.summary && (
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6E665C]">
                          {trip.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#EAE3D7] pt-3.5 text-xs font-medium text-[#6E665C]">
                      <span className="tabular-nums">共记录 {trip.days.length} 天行程</span>
                      <span className="inline-flex items-center gap-1 text-[#C65B3B]">
                        阅读游记
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </span>
                    </div>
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
