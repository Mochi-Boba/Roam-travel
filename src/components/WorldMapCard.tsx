import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { GeoPermissibleObjects } from 'd3-geo'
import { CONTINENT_BY_ID, COUNTRY_BY_CODE } from '../data/countries'
import { MICROSTATE_COUNTRIES, WORLD_FEATURES } from '../data/worldMap'
import type { CountryInfo, TripMeta } from '../types/travel'

interface WorldMapCardProps {
  visitedCodeSet: Set<string>
  tripsByCountry: Map<string, TripMeta[]>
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

interface WorldMapSvgProps {
  visitedCodeSet: Set<string>
  tripsByCountry: Map<string, TripMeta[]>
  svgRef: React.RefObject<SVGSVGElement | null>
  onPointerDownSvg: (e: React.PointerEvent<SVGSVGElement>) => void
  onHoverCode: (code: string | null, e: React.MouseEvent<SVGSVGElement>) => void
  onTapOrClickCode: (code: string | null, e: React.MouseEvent<SVGSVGElement>) => void
}

const WorldMapSvg = memo(function WorldMapSvg({
  visitedCodeSet,
  tripsByCountry,
  svgRef,
  onPointerDownSvg,
  onHoverCode,
  onTapOrClickCode,
}: WorldMapSvgProps) {
  const handleMouseOver = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = (e.target as Element | null)?.closest<SVGElement>('[data-code]')
    onHoverCode(target?.dataset.code ?? null, e)
  }

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = (e.target as Element | null)?.closest<SVGElement>('[data-code]')
    onTapOrClickCode(target?.dataset.code ?? null, e)
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
      className="h-auto w-full select-none overflow-visible"
      role="img"
      aria-label="世界旅行足迹地图"
      onPointerDown={onPointerDownSvg}
      onMouseOver={handleMouseOver}
      onClick={handleClick}
    >
      <g>
        {STATIC_MAP_PATHS.map(({ key, d, country }) => {
          const isVisited = country ? visitedCodeSet.has(country.code) : false
          const hasTrips = Boolean(
            country && (tripsByCountry.get(country.code)?.length ?? 0) > 0
          )

          return (
            <path
              key={key}
              d={d}
              data-code={country?.code}
              stroke="#FBF9F4"
              strokeWidth={0.85}
              className={
                country
                  ? `${isVisited ? 'world-map-country-visited' : 'world-map-country'} ${
                      hasTrips ? 'cursor-pointer' : 'cursor-default'
                    } transition-colors duration-150`
                  : 'world-map-country pointer-events-none'
              }
            />
          )
        })}

        {STATIC_MICRO_DOTS.map(({ country, cx, cy }) => {
          if (!visitedCodeSet.has(country.code)) return null
          const hasTrips = (tripsByCountry.get(country.code)?.length ?? 0) > 0

          return (
            <circle
              key={country.code}
              data-code={country.code}
              cx={cx}
              cy={cy}
              r={3.6}
              stroke="#FBF9F4"
              strokeWidth={1.1}
              className={`world-map-dot ${hasTrips ? 'cursor-pointer' : 'cursor-default'}`}
            />
          )
        })}
      </g>
    </svg>
  )
})

export const WorldMapCard = memo(function WorldMapCard({
  visitedCodeSet,
  tripsByCountry,
  onSelectVisitedCountry,
}: WorldMapCardProps) {
  const [hoveredCountry, setHoveredCountry] = useState<CountryInfo | null>(null)
  const [isTouchActive, setIsTouchActive] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  const pendingClientRef = useRef<{ x: number; y: number } | null>(null)
  const moveRafRef = useRef<number | null>(null)
  const hoveredCodeRef = useRef<string | null>(null)
  const lastPointerTypeRef = useRef<'mouse' | 'touch'>('mouse')

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) {
        window.cancelAnimationFrame(moveRafRef.current)
      }
    }
  }, [])

  const setDomHoverState = useCallback((code: string | null) => {
    const svg = svgRef.current
    const prev = hoveredCodeRef.current
    if (prev === code) return

    if (svg && prev) {
      svg.querySelectorAll(`[data-code="${prev}"]`).forEach((el) => {
        el.classList.remove('is-hovered')
        if (el.tagName.toLowerCase() === 'circle') {
          el.setAttribute('r', '3.6')
        }
      })
    }

    hoveredCodeRef.current = code

    if (svg && code) {
      svg.querySelectorAll(`[data-code="${code}"]`).forEach((el) => {
        el.classList.add('is-hovered')
        if (el.tagName.toLowerCase() === 'circle') {
          el.setAttribute('r', '5')
        }
      })
    }
  }, [])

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
  }, [hoveredCountry, isTouchActive, positionTooltip])

  const updatePointerFromEvent = useCallback((e: React.MouseEvent<Element>) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    lastPointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }, [])

  const handlePointerDownSvg = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      lastPointerTypeRef.current = e.pointerType === 'touch' ? 'touch' : 'mouse'
    },
    []
  )

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (hoveredCodeRef.current === null || lastPointerTypeRef.current === 'touch') {
      return
    }
    pendingClientRef.current = { x: e.clientX, y: e.clientY }
    if (moveRafRef.current !== null) return
    moveRafRef.current = window.requestAnimationFrame(() => {
      moveRafRef.current = null
      const pt = pendingClientRef.current
      const container = containerRef.current
      if (!pt || !container) return
      const rect = container.getBoundingClientRect()
      lastPointerRef.current = {
        x: pt.x - rect.left,
        y: pt.y - rect.top,
      }
      positionTooltip()
    })
  }

  const handleHoverCode = useCallback(
    (code: string | null, e: React.MouseEvent<SVGSVGElement>) => {
      if (lastPointerTypeRef.current === 'touch') return
      if (!code) {
        if (hoveredCodeRef.current !== null) {
          setDomHoverState(null)
          lastPointerRef.current = null
          setIsTouchActive(false)
          setHoveredCountry(null)
        }
        return
      }
      updatePointerFromEvent(e)
      if (hoveredCodeRef.current !== code) {
        setDomHoverState(code)
        setIsTouchActive(false)
        setHoveredCountry(COUNTRY_BY_CODE[code] ?? null)
      }
    },
    [setDomHoverState, updatePointerFromEvent]
  )

  const handleTapOrClickCode = useCallback(
    (code: string | null, e: React.MouseEvent<SVGSVGElement>) => {
      const country = code ? COUNTRY_BY_CODE[code] ?? null : null
      const hasTrips = Boolean(
        country && (tripsByCountry.get(country.code)?.length ?? 0) > 0
      )

      if (lastPointerTypeRef.current !== 'touch') {
        if (country && hasTrips) {
          onSelectVisitedCountry(country)
        }
        return
      }

      if (!code || !country) {
        setDomHoverState(null)
        lastPointerRef.current = null
        setIsTouchActive(false)
        setHoveredCountry(null)
        return
      }

      if (hoveredCodeRef.current === code) {
        if (hasTrips) {
          onSelectVisitedCountry(country)
        } else {
          setDomHoverState(null)
          lastPointerRef.current = null
          setIsTouchActive(false)
          setHoveredCountry(null)
        }
        return
      }

      updatePointerFromEvent(e)
      setDomHoverState(code)
      setIsTouchActive(true)
      setHoveredCountry(country)
    },
    [
      tripsByCountry,
      onSelectVisitedCountry,
      setDomHoverState,
      updatePointerFromEvent,
    ]
  )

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
        if (moveRafRef.current !== null) {
          window.cancelAnimationFrame(moveRafRef.current)
          moveRafRef.current = null
        }
        pendingClientRef.current = null
        setDomHoverState(null)
        lastPointerRef.current = null
        setIsTouchActive(false)
        setHoveredCountry(null)
      }}
    >
      <WorldMapSvg
        visitedCodeSet={visitedCodeSet}
        tripsByCountry={tripsByCountry}
        svgRef={svgRef}
        onPointerDownSvg={handlePointerDownSvg}
        onHoverCode={handleHoverCode}
        onTapOrClickCode={handleTapOrClickCode}
      />

      {hoveredCountry && (
        <div
          ref={tooltipRef}
          className={`${
            isTouchActive ? 'pointer-events-auto' : 'pointer-events-none'
          } absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-[#E5DFD3] bg-[#FBF9F4]/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm`}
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
          {isTouchActive && isHoveredVisited && hoveredTrips.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelectVisitedCountry(hoveredCountry)
              }}
              className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#C65B3B] px-2.5 py-0.5 text-[11px] font-medium text-white"
            >
              查看游记 →
            </button>
          )}
        </div>
      )}
    </div>
  )
})
