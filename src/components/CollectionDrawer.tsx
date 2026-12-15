import { useEffect, useState } from 'react'
import { Calendar, CheckCircle2, Circle, Edit3, MapPin, Plus, Trash2, X } from 'lucide-react'
import { CONTINENT_BY_ID, COUNTRY_BY_CODE } from '../data/countries'
import type { CountryInfo, Memory, Trip } from '../types/roam'
import type { ContinentStoryGroup, TripStoryGroup, YearStoryGroup } from '../utils/stats'

export type DrawerSelection =
  | { kind: 'country'; country: CountryInfo }
  | { kind: 'continent'; group: ContinentStoryGroup }
  | { kind: 'year'; group: YearStoryGroup }
  | { kind: 'trip'; group: TripStoryGroup }

interface CollectionDrawerProps {
  selection: DrawerSelection | null
  visitedCodeSet: Set<string>
  memories: Memory[]
  trips: Trip[]
  canEdit: boolean
  onClose: () => void
  onToggleCountryVisited: (code: string) => void
  onOpenMemory: (memory: Memory) => void
  onAddMemoryForCountry: (countryCode?: string, tripId?: string) => void
  onEditTrip: (trip: Trip) => void
  onDeleteTrip: (tripId: string) => void
}

export function CollectionDrawer({
  selection,
  visitedCodeSet,
  memories,
  trips,
  canEdit,
  onClose,
  onToggleCountryVisited,
  onOpenMemory,
  onAddMemoryForCountry,
  onEditTrip,
  onDeleteTrip,
}: CollectionDrawerProps) {
  const [countryFilter, setCountryFilter] = useState<string>('ALL')

  useEffect(() => {
    setCountryFilter('ALL')
  }, [selection])

  if (!selection) return null

  let title = ''
  let subtitle = ''
  let filteredMemories: Memory[] = []
  let filterCountries: CountryInfo[] = []
  let activeCountry: CountryInfo | null = null
  let activeTrip: Trip | null = null

  if (selection.kind === 'country') {
    activeCountry = selection.country
    title = `${activeCountry.nameZh} · ${activeCountry.nameEn}`
    subtitle = `${CONTINENT_BY_ID[activeCountry.continent].nameZh}${
      activeCountry.isTerritory ? ' · 地区' : ''
    }`
    filteredMemories = memories
      .filter((m) => m.countryCode === activeCountry!.code)
      .sort((a, b) => b.date.localeCompare(a.date))
  } else if (selection.kind === 'continent') {
    title = selection.group.nameZh
    subtitle = `${selection.group.countryCount} 个国家 · ${selection.group.memoryCount} 条回忆`
    filterCountries = selection.group.countries
    const continentMemories = memories
      .filter((m) => COUNTRY_BY_CODE[m.countryCode]?.continent === selection.group.id)
      .sort((a, b) => b.date.localeCompare(a.date))
    filteredMemories =
      countryFilter === 'ALL'
        ? continentMemories
        : continentMemories.filter((m) => m.countryCode === countryFilter)
  } else if (selection.kind === 'year') {
    title = `${selection.group.year}年`
    subtitle = `${selection.group.countryCount} 个国家 · ${selection.group.memoryCount} 条回忆`
    filterCountries = selection.group.countries
    const yearMemories = memories
      .filter((m) => m.date.startsWith(String(selection.group.year)))
      .sort((a, b) => b.date.localeCompare(a.date))
    filteredMemories =
      countryFilter === 'ALL'
        ? yearMemories
        : yearMemories.filter((m) => m.countryCode === countryFilter)
  } else if (selection.kind === 'trip') {
    activeTrip =
      trips.find((t) => t.id === selection.group.trip.id) ?? selection.group.trip
    title = activeTrip.title
    subtitle = `${activeTrip.startDate}${
      activeTrip.endDate ? ` 至 ${activeTrip.endDate}` : ''
    }`
    filterCountries = activeTrip.countryCodes
      .map((code) => COUNTRY_BY_CODE[code])
      .filter((c): c is CountryInfo => Boolean(c))
    const tripMemories = memories
      .filter((m) => m.tripId === activeTrip!.id)
      .sort((a, b) => b.date.localeCompare(a.date))
    filteredMemories =
      countryFilter === 'ALL'
        ? tripMemories
        : tripMemories.filter((m) => m.countryCode === countryFilter)
  }

  const isCountryVisited = activeCountry
    ? visitedCodeSet.has(activeCountry.code)
    : false

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#0d1519] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Country controls */}
          {activeCountry && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#131e24] p-4">
              <div className="flex items-center gap-2.5">
                {isCountryVisited ? (
                  <CheckCircle2 className="h-5 w-5 text-[#ff5a36]" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-500" />
                )}
                <div>
                  <div className="text-sm font-semibold text-white">
                    {isCountryVisited ? '已点亮此目的地' : '尚未去过'}
                  </div>
                  <div className="text-xs text-slate-400">
                    {filteredMemories.length > 0
                      ? `共有 ${filteredMemories.length} 条关联回忆`
                      : '暂无回忆记录'}
                  </div>
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleCountryVisited(activeCountry.code)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      isCountryVisited
                        ? 'border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/10'
                        : 'bg-[#ff5a36] text-white hover:bg-[#ff704f]'
                    }`}
                  >
                    {isCountryVisited ? '取消点亮' : '标记为去过'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddMemoryForCountry(activeCountry.code)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#6cd9b8] px-3.5 py-1.5 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>添加回忆</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Trip summary & actions */}
          {activeTrip && (
            <div className="mb-6 rounded-2xl border border-white/[0.08] bg-[#131e24] p-4">
              {activeTrip.summary && (
                <p className="text-sm leading-relaxed text-slate-300">
                  {activeTrip.summary}
                </p>
              )}
              {canEdit && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAddMemoryForCountry(activeTrip.countryCodes[0], activeTrip.id)
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#6cd9b8] px-3.5 py-1.5 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>为这段旅程添回忆</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditTrip(activeTrip)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>编辑旅程</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteTrip(activeTrip.id)
                      onClose()
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>删除</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Country Filter Chips */}
          {filterCountries.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCountryFilter('ALL')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  countryFilter === 'ALL'
                    ? 'bg-[#6cd9b8] text-[#0b1216]'
                    : 'border border-white/10 bg-[#131e24] text-slate-300 hover:text-white'
                }`}
              >
                全部国家
              </button>
              {filterCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCountryFilter(c.code)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    countryFilter === c.code
                      ? 'bg-[#6cd9b8] text-[#0b1216]'
                      : 'border border-white/10 bg-[#131e24] text-slate-300 hover:text-white'
                  }`}
                >
                  {c.nameZh}
                </button>
              ))}
            </div>
          )}

          {/* Memories List */}
          {filteredMemories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#131e24]/40 px-6 py-12 text-center">
              <p className="text-sm text-slate-400">这里还没有记录下回忆。</p>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    onAddMemoryForCountry(activeCountry?.code, activeTrip?.id)
                  }
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#6cd9b8] px-4 py-2 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>写下第一条回忆</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredMemories.map((memory) => {
                const country = COUNTRY_BY_CODE[memory.countryCode]
                return (
                  <button
                    key={memory.id}
                    type="button"
                    onClick={() => onOpenMemory(memory)}
                    className="group flex w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131e24] text-left transition hover:border-white/25"
                  >
                    {memory.photos[0] && (
                      <div className="h-32 w-32 shrink-0 overflow-hidden sm:w-36">
                        <img
                          src={memory.photos[0]}
                          alt={memory.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1 text-[#ff5a36]">
                            <MapPin className="h-3 w-3" />
                            {country?.nameZh ?? memory.countryCode}
                            {memory.city ? ` · ${memory.city}` : ''}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3 w-3" />
                            {memory.date}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-white">
                          {memory.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                          {memory.story}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
