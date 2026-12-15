import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { GeoPermissibleObjects } from 'd3-geo'
import { CONTINENT_BY_ID } from '../data/countries'
import { MICROSTATE_COUNTRIES, WORLD_FEATURES } from '../data/worldMap'
import type { CountryInfo, Memory } from '../types/roam'

interface WorldMapSvgProps {
  visitedCodeSet: Set<string>
  memories: Memory[]
  paintMode: boolean
  canEdit: boolean
  onSelectCountry: (country: CountryInfo) => void
}

const SVG_WIDTH = 920
const SVG_HEIGHT = 480

export function WorldMapSvg({
  visitedCodeSet,
  memories,
  paintMode,
  canEdit,
  onSelectCountry,
}: WorldMapSvgProps) {
  const [hoveredCountry, setHoveredCountry] = useState<CountryInfo | null>(null)
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null)

  const memoryCountByCode = useMemo(() => {
    const map = new Map<string, number>()
    for (const m of memories) {
      map.set(m.countryCode, (map.get(m.countryCode) ?? 0) + 1)
    }
    return map
  }, [memories])

  const { projection, paths, microDots } = useMemo(() => {
    const fc = {
      type: 'FeatureCollection' as const,
      features: WORLD_FEATURES.map((entry) => entry.feature),
    }
    const proj = geoNaturalEarth1().fitExtent(
      [
        [12, 14],
        [SVG_WIDTH - 12, SVG_HEIGHT - 14],
      ],
      fc as unknown as GeoPermissibleObjects
    )
    const gen = geoPath(proj)

    const computedPaths = WORLD_FEATURES.map((entry) => ({
      key: entry.key,
      d: gen(entry.feature as unknown as GeoPermissibleObjects) ?? '',
      country: entry.country,
    }))

    const dots = MICROSTATE_COUNTRIES.map((country) => {
      const point = proj(country.coords)
      return point
        ? {
            country,
            cx: point[0],
            cy: point[1],
          }
        : null
    }).filter((item): item is { country: CountryInfo; cx: number; cy: number } => item !== null)

    return { projection: proj, paths: computedPaths, microDots: dots }
  }, [])

  // Suppress unused projection warning while keeping memoized reference explicit
  void projection

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  return (
    <div
      className="relative w-full select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setHoveredCountry(null)
        setPointerPos(null)
      }}
    >
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="世界足迹地图"
      >
        <g>
          {paths.map(({ key, d, country }) => {
            const isVisited = country ? visitedCodeSet.has(country.code) : false
            const isHovered = Boolean(
              country && hoveredCountry && hoveredCountry.code === country.code
            )

            return (
              <path
                key={key}
                d={d}
                fill={
                  isVisited
                    ? isHovered
                      ? '#ff7454'
                      : '#ff5a36'
                    : isHovered
                      ? '#3b4c56'
                      : '#2a363d'
                }
                stroke="#0d1519"
                strokeWidth={0.75}
                className={
                  country
                    ? 'cursor-pointer transition-colors duration-150'
                    : 'pointer-events-none'
                }
                onMouseEnter={() => {
                  if (country) setHoveredCountry(country)
                }}
                onClick={() => {
                  if (country) onSelectCountry(country)
                }}
              />
            )
          })}

          {microDots.map(({ country, cx, cy }) => {
            const isVisited = visitedCodeSet.has(country.code)
            const isHovered = hoveredCountry?.code === country.code
            // Always show visited microstates; also show faint dots in paint mode or when hovered
            if (!isVisited && !(canEdit && paintMode) && !isHovered) {
              return null
            }

            return (
              <circle
                key={country.code}
                cx={cx}
                cy={cy}
                r={isHovered ? 5.2 : isVisited ? 3.8 : 2.6}
                fill={isVisited ? '#ff5a36' : '#4a5f6b'}
                stroke="#0d1519"
                strokeWidth={1}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredCountry(country)}
                onClick={() => onSelectCountry(country)}
              />
            )
          })}
        </g>
      </svg>

      {hoveredCountry && pointerPos && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-white/10 bg-[#0d1519]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
          style={{
            left: `${Math.min(Math.max(pointerPos.x, 80), 820)}px`,
            top: `${Math.max(pointerPos.y - 12, 48)}px`,
          }}
        >
          <div className="flex items-center gap-2 whitespace-nowrap font-semibold text-white">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                visitedCodeSet.has(hoveredCountry.code) ? 'bg-[#ff5a36]' : 'bg-slate-500'
              }`}
            />
            <span>{hoveredCountry.nameZh}</span>
            <span className="font-normal text-slate-400">{hoveredCountry.nameEn}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
            <span>{CONTINENT_BY_ID[hoveredCountry.continent].nameZh}</span>
            <span>·</span>
            <span>
              {visitedCodeSet.has(hoveredCountry.code)
                ? `已去过 (${memoryCountByCode.get(hoveredCountry.code) ?? 0} 条回忆)`
                : canEdit && paintMode
                  ? '点击点亮'
                  : '未去过 · 点击查看'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
