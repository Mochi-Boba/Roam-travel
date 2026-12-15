import { useRef, useState } from 'react'
import {
  BookOpen,
  Calendar,
  Download,
  Globe2,
  List,
  Luggage,
  MapPin,
  Plus,
  Rocket,
  Upload,
} from 'lucide-react'
import { COUNTRY_BY_CODE } from '../data/countries'
import type { Memory, RoamProfile } from '../types/roam'
import type {
  ContinentStoryGroup,
  RoamStats,
  TripStoryGroup,
  YearStoryGroup,
} from '../utils/stats'
import { formatCountryPreview } from '../utils/stats'

export type StoriesTab = 'trips' | 'continents' | 'timeline'

interface StoriesSectionProps {
  profile: RoamProfile
  stats: RoamStats
  memories: Memory[]
  canEdit: boolean
  onOpenNewMemory: () => void
  onOpenNewTrip: () => void
  onOpenMemory: (memory: Memory) => void
  onOpenContinent: (group: ContinentStoryGroup) => void
  onOpenYear: (group: YearStoryGroup) => void
  onOpenTrip: (group: TripStoryGroup) => void
  onImportFile: (file: File) => void
  onExportBackup: () => void
  onOpenPublishGuide: () => void
}

export function StoriesSection({
  profile,
  stats,
  memories,
  canEdit,
  onOpenNewMemory,
  onOpenNewTrip,
  onOpenMemory,
  onOpenContinent,
  onOpenYear,
  onOpenTrip,
  onImportFile,
  onExportBackup,
  onOpenPublishGuide,
}: StoriesSectionProps) {
  const [activeTab, setActiveTab] = useState<StoriesTab>('continents')
  const [timelineOrder, setTimelineOrder] = useState<'desc' | 'asc'>('desc')
  const [expandAllMemories, setExpandAllMemories] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const yearGroups =
    timelineOrder === 'desc' ? stats.yearStoriesDesc : stats.yearStoriesAsc

  const sortedMemoriesForExpand = [...memories].sort((a, b) =>
    timelineOrder === 'desc'
      ? b.date.localeCompare(a.date)
      : a.date.localeCompare(b.date)
  )

  return (
    <section className="mx-auto w-full max-w-[1280px] px-4 pb-20 pt-14 sm:px-8">
      {/* Centered Header */}
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {profile.title}
        </h1>
        <p className="mt-2 text-sm text-slate-400">{profile.subtitle}</p>
      </div>

      {/* Sub-header & Backup/Edit Actions */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-white sm:text-2xl">
          {profile.sectionHeading}
        </h2>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenNewMemory}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#6cd9b8] px-4 py-1.5 text-xs font-semibold text-[#0b1216] transition hover:bg-[#83e3c6]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>记录回忆</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  onImportFile(file)
                  e.target.value = ''
                }
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导入备份</span>
            </button>

            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>导出备份</span>
            </button>

            <button
              type="button"
              onClick={onOpenPublishGuide}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
            >
              <Rocket className="h-3.5 w-3.5 text-[#ff5a36]" />
              <span>发布上线</span>
            </button>
          </div>
        )}
      </div>

      {/* Segmented Pill Switcher */}
      <div className="mt-8 flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#131e24] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('trips')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
              activeTab === 'trips'
                ? 'bg-[#6cd9b8] font-semibold text-[#0b1216] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Luggage className="h-3.5 w-3.5" />
            <span>按旅程</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('continents')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
              activeTab === 'continents'
                ? 'bg-[#6cd9b8] font-semibold text-[#0b1216] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>按大洲</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
              activeTab === 'timeline'
                ? 'bg-[#6cd9b8] font-semibold text-[#0b1216] shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>时间线</span>
          </button>
        </div>
      </div>

      {/* ======================== Tab 1: 按旅程 ======================== */}
      {activeTab === 'trips' && (
        <div className="mt-6">
          <p className="text-center text-xs text-slate-400 sm:text-sm">
            把同一段出行串联成完整旅程，沿着路线重温一路风景。
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.tripStories.map((group) => (
              <button
                key={group.trip.id}
                type="button"
                onClick={() => onOpenTrip(group)}
                className="group relative h-44 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131e24] text-left transition hover:-translate-y-0.5 hover:border-white/25"
              >
                {group.coverImage ? (
                  <img
                    src={group.coverImage}
                    alt={group.trip.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-[#192830] to-[#0f181d]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />

                <div className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] text-slate-200 backdrop-blur-sm">
                  {group.trip.startDate.slice(0, 7)}
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="line-clamp-1 text-lg font-bold text-white">
                    {group.trip.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-200/90">
                    {group.countryCount} 个国家 · {group.memoryCount} 条回忆
                  </div>
                  {group.countries.length > 0 && (
                    <div className="mt-1 line-clamp-1 text-[11px] text-slate-300/80">
                      {formatCountryPreview(group.countries, 4)}
                    </div>
                  )}
                </div>
              </button>
            ))}

            {canEdit && (
              <button
                type="button"
                onClick={onOpenNewTrip}
                className="flex h-44 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-[#131e24]/50 p-4 text-slate-400 transition hover:border-[#6cd9b8]/60 hover:bg-[#131e24] hover:text-[#6cd9b8]"
              >
                <Plus className="h-6 w-6" />
                <span className="text-sm font-medium">新建一段旅程</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ======================== Tab 2: 按大洲 ======================== */}
      {activeTab === 'continents' && (
        <div className="mt-6">
          <p className="text-center text-xs text-slate-400 sm:text-sm">
            选一个大洲，再选一个国家，慢慢翻回你的回忆。
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.continentStories.map((group) => {
              const isEmpty = group.memoryCount === 0
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onOpenContinent(group)}
                  className={`group relative h-44 overflow-hidden rounded-2xl border text-left transition ${
                    isEmpty
                      ? 'border-white/[0.06] bg-[#121c22] hover:border-white/15'
                      : 'border-white/[0.08] bg-[#131e24] hover:-translate-y-0.5 hover:border-white/25'
                  }`}
                >
                  {!isEmpty && group.coverImage && (
                    <img
                      src={group.coverImage}
                      alt={group.nameZh}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div
                    className={`absolute inset-0 ${
                      isEmpty
                        ? 'bg-transparent'
                        : 'bg-gradient-to-t from-black/85 via-black/40 to-black/15'
                    }`}
                  />

                  <span
                    className="absolute right-3.5 top-3.5 text-lg opacity-85"
                    aria-hidden="true"
                  >
                    {group.badge}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div
                      className={`text-xl font-bold ${
                        isEmpty ? 'text-slate-400' : 'text-white'
                      }`}
                    >
                      {group.nameZh}
                    </div>
                    {isEmpty ? (
                      <div className="mt-1 text-xs text-slate-500">还没有回忆</div>
                    ) : (
                      <>
                        <div className="mt-0.5 text-xs text-slate-200/90">
                          {group.countryCount} 个国家 · {group.memoryCount} 条回忆
                        </div>
                        <div className="mt-1 line-clamp-1 text-[11px] text-slate-300/80">
                          {formatCountryPreview(group.countries, 4)}
                        </div>
                      </>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ======================== Tab 3: 时间线 ======================== */}
      {activeTab === 'timeline' && (
        <div className="mt-6">
          <p className="text-center text-xs italic text-slate-300 sm:text-sm">
            {memories.length > 0 && stats.minYear && stats.maxYear
              ? `${memories.length} 条回忆，${stats.memoryCountryCount} 个国家，${stats.minYear} 到 ${stats.maxYear}。这是你目前为止的故事。`
              : '还没有记录下任何回忆，点击右上角「记录回忆」写下第一篇故事吧。'}
          </p>

          {memories.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-[#131e24] p-0.5">
                <button
                  type="button"
                  onClick={() => setTimelineOrder('asc')}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    timelineOrder === 'asc'
                      ? 'bg-[#6cd9b8] font-semibold text-[#0b1216]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  从最早开始
                </button>
                <button
                  type="button"
                  onClick={() => setTimelineOrder('desc')}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    timelineOrder === 'desc'
                      ? 'bg-[#6cd9b8] font-semibold text-[#0b1216]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  从最近开始
                </button>
              </div>

              <button
                type="button"
                onClick={() => setExpandAllMemories((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  expandAllMemories
                    ? 'border-[#6cd9b8]/50 bg-[#6cd9b8]/15 text-[#6cd9b8]'
                    : 'border-white/[0.08] bg-[#131e24] text-slate-300 hover:border-white/20 hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>{expandAllMemories ? '收起全部回忆' : '展开全部回忆'}</span>
              </button>
            </div>
          )}

          {!expandAllMemories ? (
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {yearGroups.map((group) => (
                <button
                  key={group.year}
                  type="button"
                  onClick={() => onOpenYear(group)}
                  className="group relative h-44 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131e24] text-left transition hover:-translate-y-0.5 hover:border-white/25"
                >
                  {group.coverImage ? (
                    <img
                      src={group.coverImage}
                      alt={`${group.year}年`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-[#192830] to-[#0f181d]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="tabular-nums text-3xl font-extrabold tracking-tight text-white">
                      {group.year}年
                    </div>
                    <div className="mt-1 text-xs text-slate-200/90">
                      {group.countryCount} 个国家 · {group.memoryCount} 条回忆
                    </div>
                    <div className="mt-1 line-clamp-1 text-[11px] text-slate-300/80">
                      {formatCountryPreview(group.countries, 4)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
              {sortedMemoriesForExpand.map((memory) => {
                const country = COUNTRY_BY_CODE[memory.countryCode]
                return (
                  <button
                    key={memory.id}
                    type="button"
                    onClick={() => onOpenMemory(memory)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131e24] text-left transition hover:border-white/25 sm:flex-row"
                  >
                    {memory.photos[0] && (
                      <div className="h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-44">
                        <img
                          src={memory.photos[0]}
                          alt={memory.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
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
                        <h3 className="mt-1.5 text-base font-bold text-white">
                          {memory.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                          {memory.story}
                        </p>
                      </div>
                      {memory.tags && memory.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {memory.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-300"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
