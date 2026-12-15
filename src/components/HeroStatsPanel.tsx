import { ArrowUpRight, Compass, ListChecks, PaintBucket, Sparkles, X } from 'lucide-react'
import type { CountryInfo, Memory } from '../types/roam'
import type { RoamStats } from '../utils/stats'
import { WorldMapSvg } from './WorldMapSvg'

interface HeroStatsPanelProps {
  stats: RoamStats
  memories: Memory[]
  isDemo?: boolean
  canEdit: boolean
  paintMode: boolean
  onTogglePaintMode: () => void
  onSelectCountry: (country: CountryInfo) => void
  onOpenCountryPicker: () => void
  onOpenSharePoster: () => void
  onClearDemo: () => void
}

export function HeroStatsPanel({
  stats,
  memories,
  isDemo,
  canEdit,
  paintMode,
  onTogglePaintMode,
  onSelectCountry,
  onOpenCountryPicker,
  onOpenSharePoster,
  onClearDemo,
}: HeroStatsPanelProps) {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-4 pt-6 sm:px-8 sm:pt-8">
      {isDemo && canEdit && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#6cd9b8]/25 bg-[#122227]/80 px-4 py-2.5 text-sm text-slate-200">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#6cd9b8]" />
            <span>
              当前显示的是预置示例数据，你可以直接点击地图或右侧按钮体验功能，随时开启自己的旅行记录。
            </span>
          </div>
          <button
            type="button"
            onClick={onClearDemo}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6cd9b8] px-3.5 py-1 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
          >
            <X className="h-3.5 w-3.5" />
            清空示例，开始记录我的旅程
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0d1519] p-6 shadow-2xl sm:p-10">
        {/* Subtle top-right action bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#ff5a36]">
            <Compass className="h-4 w-4" />
            <span>我的世界</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={onTogglePaintMode}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    paintMode
                      ? 'border-[#ff5a36]/70 bg-[#ff5a36]/15 text-[#ff866b]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                  title="开启后点击地图国家直接切换去过状态"
                >
                  <PaintBucket className="h-3.5 w-3.5" />
                  <span>{paintMode ? '快速点亮中（点击地图）' : '地图点亮模式'}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCountryPicker}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  <span>批量勾选国家</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenSharePoster}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-100 transition hover:border-[#ff5a36]/60 hover:bg-[#ff5a36]/15"
            >
              <span>分享我的地图</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Main 2-column dashboard matching Screenshot 1 */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left stats column */}
          <div className="lg:col-span-5">
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums text-6xl font-extrabold tracking-tight text-white sm:text-7xl">
                {stats.visitedSovereignCount}
              </span>
              <span className="tabular-nums text-2xl font-normal text-slate-400 sm:text-3xl">
                / 195
              </span>
            </div>

            <div className="mt-2 text-xl font-bold text-slate-100 sm:text-2xl">
              个国家 · 世界的 {stats.worldPercent}%
            </div>

            {stats.visitedTerritoryCount > 0 && (
              <div className="mt-1.5 text-sm text-slate-400">
                另有 {stats.visitedTerritoryCount} 个地区
              </div>
            )}

            <div className="mt-2 text-sm font-semibold text-[#ff5a36]">
              去过的国家比地球上约 {stats.percentileText} 的人更多
            </div>

            {/* Global progress bar */}
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#1e2a31]">
              <div
                className="h-full rounded-full bg-[#ff5a36] transition-all duration-500"
                style={{
                  width: `${
                    stats.visitedSovereignCount > 0
                      ? Math.max(2, (stats.visitedSovereignCount / 195) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            {/* 2x3 Continent progress grid */}
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
              {stats.continentMapStats.map((cont) => (
                <div key={cont.id}>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-slate-300">{cont.nameZh}</span>
                    <span className="tabular-nums font-medium text-slate-200">
                      {cont.visited} / {cont.total}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1e2a31]">
                    <div
                      className="h-full rounded-full bg-[#ff5a36] transition-all duration-500"
                      style={{
                        width: `${cont.visited > 0 ? Math.max(4, cont.percent) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom legend */}
            <div className="mt-7 flex items-center gap-2 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-block h-3 w-3 rounded-full bg-[#ff5a36]" />
              <span className="tabular-nums">去过 ({stats.totalVisitedCount})</span>
              {canEdit && (
                <span className="ml-2 text-xs text-slate-500">
                  {paintMode
                    ? '· 点击地图即可点亮或取消'
                    : '· 点击地图国家可查看或添加回忆'}
                </span>
              )}
            </div>
          </div>

          {/* Right interactive SVG world map */}
          <div className="lg:col-span-7">
            <WorldMapSvg
              visitedCodeSet={stats.visitedCodeSet}
              memories={memories}
              paintMode={paintMode}
              canEdit={canEdit}
              onSelectCountry={onSelectCountry}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
