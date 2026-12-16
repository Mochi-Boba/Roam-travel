import { useEffect, useState } from 'react'
import { ArrowRight, BedDouble, Bus, TrainFront } from 'lucide-react'
import { COUNTRY_BY_CODE } from '../data/countries'
import type { CountryInfo, TravelTrip } from '../types/travel'
import type { TravelStats } from '../utils/travelStats'
import type { LightboxInput } from './PhotoLightbox'
import { WorldMapCard } from './WorldMapCard'

interface FootprintOverviewProps {
  stats: TravelStats
  trips: TravelTrip[]
  onOpenTrip: (tripId: string) => void
  onOpenTripsForCountry: (country: CountryInfo) => void
  onOpenAllTrips: () => void
  onOpenLightbox: (input: LightboxInput) => void
}

export function FootprintOverview({
  stats,
  trips,
  onOpenTrip,
  onOpenTripsForCountry,
  onOpenAllTrips,
  onOpenLightbox,
}: FootprintOverviewProps) {
  const [selectedTripId, setSelectedTripId] = useState<string>(trips[0]?.id ?? '')
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0)

  const selectedTrip =
    trips.find((t) => t.id === selectedTripId) ?? trips[0] ?? null

  useEffect(() => {
    setSelectedDayIndex(0)
  }, [selectedTrip?.id])

  const selectedDay =
    selectedTrip?.days[selectedDayIndex] ?? selectedTrip?.days[0] ?? null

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

      {/* Lower Split Showcase: Left Trip Cards + Right Interactive Day-by-Day Preview */}
      {selectedTrip && (
        <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Column: Full-bleed Atmospheric Trip Cards */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {trips.slice(0, 3).map((trip) => {
              const isSelected = trip.id === selectedTrip.id
              const countriesText = trip.countryCodes
                .map((c) => COUNTRY_BY_CODE[c]?.nameZh ?? c)
                .join(' · ')

              return (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => setSelectedTripId(trip.id)}
                  className={`group relative w-full overflow-hidden rounded-2xl text-left transition duration-300 ${
                    trips.length === 1 ? 'h-56' : 'h-44'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#C65B3B] ring-offset-2 ring-offset-[#F6F3EC]'
                      : 'border border-[#E5DFD3] opacity-90 hover:opacity-100'
                  }`}
                >
                  <img
                    src={trip.cover}
                    alt={trip.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />

                  <div className="absolute left-4 top-3.5 rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                    {trip.seasonLabel} · {trip.daysCount}天
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="text-[11px] text-white/80">{countriesText}</div>
                    <h3 className="mt-0.5 font-serif-editorial text-lg font-bold text-white">
                      {trip.title}
                    </h3>
                  </div>
                </button>
              )
            })}

            {trips.length === 1 && (
              <div className="card-editorial rounded-2xl p-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8E8579]">
                  Route Overview
                </div>
                <div className="mt-2 text-xs font-medium leading-6 text-[#9A4026]">
                  {selectedTrip.routeSummary.join(' → ')}
                </div>
                <p className="mt-2 text-xs leading-6 text-[#5B534A]">
                  {selectedTrip.summary}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenAllTrips}
              className="flex items-center justify-between rounded-2xl border border-[#E5DFD3] bg-[#FBF9F4] px-5 py-3.5 text-sm font-medium text-[#3A3530] transition hover:border-[#C65B3B]/50 hover:text-[#C65B3B]"
            >
              <span>浏览全部历年旅程（{trips.length}）</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Right Column: Day-by-Day Editorial Preview Panel */}
          <div className="card-editorial flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-8">
            <div>
              {/* Trip header & quick Day switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3D7] pb-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedTrip.days.map((d, idx) => (
                    <button
                      key={d.day}
                      type="button"
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`tabular-nums rounded-full px-3 py-1 text-xs font-medium transition ${
                        idx === selectedDayIndex
                          ? 'bg-[#C65B3B] text-white'
                          : 'bg-[#EFEAE0] text-[#6E665C] hover:bg-[#E5DFD3] hover:text-[#1E1B18]'
                      }`}
                    >
                      Day {String(d.day).padStart(2, '0')}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenTrip(selectedTrip.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#C65B3B] transition hover:text-[#B04C2E]"
                >
                  <span>查看互动地图与完整游记</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {selectedDay && (
                <div className="mt-5">
                  <div className="tabular-nums text-xs font-medium text-[#8E8579]">
                    {selectedTrip.title} · {selectedDay.date}
                  </div>

                  <h2 className="mt-1.5 font-serif-editorial text-2xl font-bold text-[#1E1B18] sm:text-[26px]">
                    Day {String(selectedDay.day).padStart(2, '0')} · {selectedDay.title}
                  </h2>

                  {(selectedDay.transport || selectedDay.hotel) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E665C]">
                      {selectedDay.transport && (
                        <span className="inline-flex items-center gap-1.5">
                          {selectedDay.transport.includes('火车') ? (
                            <TrainFront className="h-3.5 w-3.5 text-[#2B5B7D]" />
                          ) : (
                            <Bus className="h-3.5 w-3.5 text-[#C65B3B]" />
                          )}
                          <span>{selectedDay.transport}</span>
                        </span>
                      )}
                      {selectedDay.hotel && (
                        <span className="inline-flex items-center gap-1.5">
                          <BedDouble className="h-3.5 w-3.5 text-[#1E1B18]" />
                          <span>住宿：{selectedDay.hotel}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Journal reflection note */}
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#3A3530]">
                    {selectedDay.note}
                  </p>

                  {/* Photos strip */}
                  {selectedDay.photos.length > 0 && (
                    <div className="mt-6">
                      <div
                        className={`grid gap-4 ${
                          selectedDay.photos.length === 1
                            ? 'grid-cols-1'
                            : 'grid-cols-1 sm:grid-cols-2'
                        }`}
                      >
                        {selectedDay.photos.slice(0, 2).map((photo, idx) => {
                          const aspect = photo.aspect ?? 'landscape'
                          const aspectClass =
                            aspect === 'portrait'
                              ? 'aspect-[3/4]'
                              : aspect === 'square'
                                ? 'aspect-square'
                                : 'aspect-[4/3]'
                          const singleWidthClass =
                            selectedDay.photos.length === 1 && aspect === 'portrait'
                              ? 'max-w-sm'
                              : selectedDay.photos.length === 1 && aspect === 'square'
                                ? 'max-w-md'
                                : ''

                          return (
                            <figure key={idx} className={`group ${singleWidthClass}`}>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenLightbox({
                                    photos: selectedDay.photos.map((p) => ({
                                      src: p.src,
                                      caption: p.caption || selectedDay.title,
                                      location: p.location || selectedDay.stops?.[0] || '',
                                      date: selectedDay.date,
                                      tripId: selectedTrip.id,
                                      tripTitle: selectedTrip.title,
                                    })),
                                    initialIndex: idx,
                                  })
                                }
                                className="block w-full overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#EAE3D7]"
                              >
                                <img
                                  src={photo.src}
                                  alt={photo.caption || selectedDay.title}
                                  className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${aspectClass}`}
                                />
                              </button>
                              {photo.caption && (
                                <figcaption className="mt-2 text-xs text-[#6E665C]">
                                  {photo.caption}
                                </figcaption>
                              )}
                            </figure>
                          )
                        })}
                      </div>

                      {selectedDay.photos.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onOpenTrip(selectedTrip.id)}
                          className="mt-3 text-xs font-medium text-[#C65B3B] transition hover:text-[#B04C2E]"
                        >
                          当天共 {selectedDay.photos.length} 张精选照片，点击进入完整游记查看全部 →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
