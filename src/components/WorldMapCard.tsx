import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { GeoPermissibleObjects } from 'd3-geo'
import { CONTINENT_BY_ID } from '../data/countries'
import { MICROSTATE_COUNTRIES, WORLD_FEATURES } from '../data/worldMap'
import type { CountryInfo, TravelTrip } from '../types/travel'

interface WorldMapCardProps {
  visitedCodeSet: Set<string>
  tripsByCountry: Map<string, TravelTrip[]>
  onSelectVisitedCountry: (country: CountryInfo) => void
}

const SVG_WIDTH = 900
const SVG_HEIGHT = 440

const { STATIC_MAP_PATHS, STATIC_MICRO_DOTS } = (() => {
  const fc = {
    type: 'FeatureCollection' as const,
    features: WORLD_FEATURES.map((entry) => entry.feature),
  }
  const proj = geoNaturalEarth1().fitExtent(
    [
      [10, 12],
      [SVG_WIDTH - 10, SVG_HEIGHT - 12],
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

  return { STATIC_MAP_PATHS: computedPaths, STATIC_MICRO_DOTS: dots }
})()

export const WorldMapCard = memo(function WorldMapCard({
  visitedCodeSet,
  tripsByCountry,
  onSelectVisitedCountry,
}: WorldMapCardProps) {
  const [hoveredCountry, setHoveredCountry] = useState<CountryInfo | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)

  const positionTooltip = useCallback(() => {
    const pos = lastPointerRef.current
    const container = containerRef.current
    const tooltip = tooltipRef.current
    if (!pos || !container || !tooltip) return

    const maxLeft = Math.max(85, container.clientWidth - 85)
    tooltip.style.left = `${Math.min(Math.max(pos.x, 85), maxLeft)}px`
    tooltip.style.top = `${Math.max(pos.y - 10, 48)}px`
  }, [])

  useLayoutEffect(() => {
    if (hoveredCountry) {
      positionTooltip()
    }
  }, [hoveredCountry, positionTooltip])

  const updatePointerFromEvent = (e: React.MouseEvent<Element>) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    lastPointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    updatePointerFromEvent(e)
    positionTooltip()
  }

  const handleHoverCountry = (e: React.MouseEvent<Element>, country: CountryInfo) => {
    updatePointerFromEvent(e)
    setHoveredCountry(country)
  }

  const hoveredTrips = hoveredCountry
    ? tripsByCountry.get(hoveredCountry.code) ?? []
    : []
  const isHoveredVisited = hoveredCountry
    ? visitedCodeSet.has(hoveredCountry.code)
    : false

  return (
    <div
      ref={containerRef}
      className="card-editorial relative flex h-full flex-col justify-center overflow-hidden rounded-2xl p-4 sm:p-6"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        lastPointerRef.current = null
        setHoveredCountry(null)
      }}
    >
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="h-auto w-full select-none overflow-visible"
        role="img"
        aria-label="世界旅行足迹地图"
      >
        <g>
          {STATIC_MAP_PATHS.map(({ key, d, country }) => {
            const isVisited = country ? visitedCodeSet.has(country.code) : false
            const isHovered = Boolean(
              country && hoveredCountry && hoveredCountry.code === country.code
            )
            const hasTrips = Boolean(
              country && (tripsByCountry.get(country.code)?.length ?? 0) > 0
            )

            return (
              <path
                key={key}
                d={d}
                fill={
                  isVisited
                    ? isHovered
                      ? '#B04C2E'
                      : '#C65B3B'
                    : isHovered
                      ? '#D6CFC2'
                      : '#E4DDD1'
                }
                stroke="#FBF9F4"
                strokeWidth={0.85}
                className={
                  country
                    ? hasTrips
                      ? 'cursor-pointer transition-colors duration-150'
                      : 'cursor-default transition-colors duration-150'
                    : 'pointer-events-none'
                }
                onMouseEnter={(e) => {
                  if (country) handleHoverCountry(e, country)
                }}
                onClick={() => {
                  if (country && hasTrips) onSelectVisitedCountry(country)
                }}
              />
            )
          })}

          {STATIC_MICRO_DOTS.map(({ country, cx, cy }) => {
            const isVisited = visitedCodeSet.has(country.code)
            if (!isVisited) return null
            const isHovered = hoveredCountry?.code === country.code
            const hasTrips = (tripsByCountry.get(country.code)?.length ?? 0) > 0

            return (
              <circle
                key={country.code}
                cx={cx}
                cy={cy}
                r={isHovered ? 5 : 3.6}
                fill={isHovered ? '#B04C2E' : '#C65B3B'}
                stroke="#FBF9F4"
                strokeWidth={1.1}
                className={hasTrips ? 'cursor-pointer' : 'cursor-default'}
                onMouseEnter={(e) => handleHoverCountry(e, country)}
                onClick={() => {
                  if (hasTrips) onSelectVisitedCountry(country)
                }}
              />
            )
          })}
        </g>
      </svg>

      {hoveredCountry && (
        <div
          ref={tooltipRef}
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-[#E5DFD3] bg-[#FBF9F4]/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 whitespace-nowrap font-semibold text-[#1E1B18]">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isHoveredVisited ? 'bg-[#C65B3B]' : 'bg-[#CFC8BA]'
              }`}
            />
            <span>{hoveredCountry.nameZh}</span>
            <span className="font-normal text-[#6E665C]">{hoveredCountry.nameEn}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-[#6E665C]">
            {CONTINENT_BY_ID[hoveredCountry.continent].nameZh} ·{' '}
            {isHoveredVisited
              ? hoveredTrips.length > 0
                ? `去过 · ${hoveredTrips.length} 趟游记`
                : hoveredCountry.code === 'CN'
                  ? '居住地'
                  : '去过'
              : '尚未踏足'}
          </div>
        </div>
      )}
    </div>
  )
})
