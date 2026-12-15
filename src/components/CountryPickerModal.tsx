import { useMemo, useState } from 'react'
import { Check, Search, X } from 'lucide-react'
import { CONTINENTS, COUNTRIES } from '../data/countries'
import type { ContinentId } from '../types/roam'

interface CountryPickerModalProps {
  isOpen: boolean
  visitedCodeSet: Set<string>
  memoryLockedCodes: Set<string>
  onClose: () => void
  onToggleCountry: (code: string) => void
}

export function CountryPickerModal({
  isOpen,
  visitedCodeSet,
  memoryLockedCodes,
  onClose,
  onToggleCountry,
}: CountryPickerModalProps) {
  const [query, setQuery] = useState('')
  const [activeContinent, setActiveContinent] = useState<ContinentId | 'ALL'>('ALL')

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CONTINENTS.map((cont) => {
      const list = COUNTRIES.filter((c) => {
        if (c.continent !== cont.id) return false
        if (activeContinent !== 'ALL' && c.continent !== activeContinent) return false
        if (!q) return true
        return (
          c.nameZh.includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.code.toLowerCase() === q
        )
      }).sort((a, b) => a.nameZh.localeCompare(b.nameZh, 'zh-CN'))
      return { cont, list }
    }).filter((g) => g.list.length > 0)
  }, [query, activeContinent])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-3xl border border-white/10 bg-[#0d1519] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">批量勾选去过的国家与地区</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              当前已点亮 {visitedCodeSet.size} 个目的地（包含小岛国和特别行政区）
            </p>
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

        <div className="border-b border-white/[0.06] px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索中文名、英文名或两字母代码（如 Japan / JP）..."
              className="w-full rounded-xl border border-white/10 bg-[#131e24] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveContinent('ALL')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                activeContinent === 'ALL'
                  ? 'bg-[#6cd9b8] text-[#0b1216]'
                  : 'bg-[#131e24] text-slate-300 hover:text-white'
              }`}
            >
              全部
            </button>
            {CONTINENTS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveContinent(c.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  activeContinent === c.id
                    ? 'bg-[#6cd9b8] text-[#0b1216]'
                    : 'bg-[#131e24] text-slate-300 hover:text-white'
                }`}
              >
                {c.nameZh}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {grouped.map(({ cont, list }) => (
            <div key={cont.id}>
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span>{cont.badge}</span>
                <span>{cont.nameZh}</span>
                <span className="text-slate-600">({list.length})</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {list.map((country) => {
                  const isVisited = visitedCodeSet.has(country.code)
                  const hasMemory = memoryLockedCodes.has(country.code)
                  return (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => onToggleCountry(country.code)}
                      title={
                        hasMemory
                          ? '该国家下已有回忆记录，将自动保持点亮'
                          : country.nameEn
                      }
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                        isVisited
                          ? 'border-[#ff5a36]/50 bg-[#ff5a36]/15 text-white'
                          : 'border-white/[0.06] bg-[#131e24] text-slate-300 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span className="truncate">
                        {country.nameZh}
                        {country.isTerritory ? (
                          <span className="ml-1 text-[10px] text-slate-400">地区</span>
                        ) : null}
                      </span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          isVisited
                            ? 'bg-[#ff5a36] text-white'
                            : 'border border-white/20'
                        }`}
                      >
                        {isVisited && <Check className="h-2.5 w-2.5" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
