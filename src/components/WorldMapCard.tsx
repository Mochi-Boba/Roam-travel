import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CONTINENT_BY_ID, COUNTRY_BY_CODE } from '../data/countries'
import {
  PREBAKED_CONTINENT_TRANSFORMS,
  PREBAKED_GRATICULE_PATH,
  PREBAKED_MAP_PATHS,
  PREBAKED_MICRO_DOTS,
  type MapTransform,
} from '../data/worldMapPrebaked'
import type { ContinentId, CountryInfo, TripMeta } from '../types/travel'
import {
  HandDrawnAtlasCorner,
  HandDrawnCompassRose,
  HandDrawnMapShip,
  HandDrawnMinusIcon,
  HandDrawnPlusIcon,
  HandDrawnResetIcon,
  HandDrawnZoomFrame,
} from './HandDrawnAccents'

interface WorldMapCardProps {
  visitedCodeSet: Set<string>
  tripsByCountry: Map<string, TripMeta[]>
  focusedContinent?: ContinentId | null
  onClearContinentFocus?: () => void
  onSelectVisitedCountry: (country: CountryInfo) => void
}

const SVG_WIDTH = 900
const SVG_HEIGHT = 440
const IDENTITY_TRANSFORM: MapTransform = { k: 1, tx: 0, ty: 0 }
const MIN_SCALE = 1
const MAX_SCALE = 6

function clampTransform(next: MapTransform): MapTransform {
  const k = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next.k))
  if (k <= 1.001) return IDENTITY_TRANSFORM
  const minTx = SVG_WIDTH - SVG_WIDTH * k
  const minTy = SVG_HEIGHT - SVG_HEIGHT * k
  return {
    k,
    tx: Math.min(0, Math.max(minTx, next.tx)),
    ty: Math.min(0, Math.max(minTy, next.ty)),
  }
}

const STATIC_MAP_PATHS = PREBAKED_MAP_PATHS.map((entry) => ({
  key: entry.key,
  d: entry.d,
  country: entry.code ? COUNTRY_BY_CODE[entry.code] ?? null : null,
}))

const STATIC_MICRO_DOTS = PREBAKED_MICRO_DOTS.map((entry) => ({
  country: COUNTRY_BY_CODE[entry.code],
  cx: entry.cx,
  cy: entry.cy,
})).filter((item): item is { country: CountryInfo; cx: number; cy: number } => Boolean(item.country))

const CONTINENT_TRANSFORMS = PREBAKED_CONTINENT_TRANSFORMS

interface WorldMapSvgProps {
  visitedCodeSet: Set<string>
  tripsByCountry: Map<string, TripMeta[]>
  transform: MapTransform
  isDragging: boolean
  svgRef: React.RefObject<SVGSVGElement | null>
  onPointerDownSvg: (e: React.PointerEvent<SVGSVGElement>) => void
  onHoverCode: (code: string | null, e: React.MouseEvent<SVGSVGElement>) => void
  onTapOrClickCode: (code: string | null, e: React.MouseEvent<SVGSVGElement>) => void
}

const WorldMapSvg = memo(function WorldMapSvg({
  visitedCodeSet,
  tripsByCountry,
  transform,
  isDragging,
  svgRef,
  onPointerDownSvg,
  onHoverCode,
  onTapOrClickCode,
}: WorldMapSvgProps) {
  const dotScale = Math.pow(transform.k, 0.55)
  const baseDotRadius = 3.6 / dotScale
  const dotStroke = 1.1 / dotScale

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
      className={`h-auto w-full select-none overflow-hidden ${
        transform.k > 1.02 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      role="img"
      aria-label="世界旅行足迹地图"
      onPointerDown={onPointerDownSvg}
      onMouseOver={handleMouseOver}
      onClick={handleClick}
    >
      <defs>
        <radialGradient id="roam-wash-a" cx="28%" cy="32%" r="58%">
          <stop offset="0%" stopColor="#D87B5A" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#C65B3B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roam-wash-b" cx="76%" cy="68%" r="54%">
          <stop offset="0%" stopColor="#A94326" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#C65B3B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roam-wash-c" cx="82%" cy="18%" r="40%">
          <stop offset="0%" stopColor="#E29273" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#C65B3B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roam-wash-h-a" cx="28%" cy="32%" r="58%">
          <stop offset="0%" stopColor="#C86342" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#B04C2E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roam-wash-h-b" cx="76%" cy="68%" r="54%">
          <stop offset="0%" stopColor="#9C3A1E" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#B04C2E" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="roam-atlas-wash"
          width="140"
          height="140"
          patternUnits="userSpaceOnUse"
        >
          <rect width="140" height="140" fill="#C65B3B" />
          <rect width="140" height="140" fill="url(#roam-wash-a)" />
          <rect width="140" height="140" fill="url(#roam-wash-b)" />
          <rect width="140" height="140" fill="url(#roam-wash-c)" />
        </pattern>
        <pattern
          id="roam-atlas-wash-hover"
          width="140"
          height="140"
          patternUnits="userSpaceOnUse"
        >
          <rect width="140" height="140" fill="#B04C2E" />
          <rect width="140" height="140" fill="url(#roam-wash-h-a)" />
          <rect width="140" height="140" fill="url(#roam-wash-h-b)" />
        </pattern>
      </defs>
      <g
        transform={`translate(${transform.tx} ${transform.ty}) scale(${transform.k})`}
        className={isDragging ? 'transition-none' : 'transition-transform duration-300 ease-out'}
      >
        <path
          d={PREBAKED_GRATICULE_PATH}
          fill="none"
          stroke="#C8BFB0"
          strokeWidth={0.55}
          strokeOpacity={0.36}
          vectorEffect="non-scaling-stroke"
          className="pointer-events-none"
        />
        <g
          className="pointer-events-none select-none"
          fontFamily="Songti SC, Noto Serif SC, Georgia, serif"
          fontStyle="italic"
          fontSize="7.5"
          letterSpacing="2.4"
          fill="#9E9485"
          fillOpacity="0.48"
          textAnchor="middle"
        >
          <text x={118} y={272}>PACIFIC OCEAN</text>
          <text x={354} y={316}>ATLANTIC OCEAN</text>
          <text x={596} y={274}>INDIAN OCEAN</text>
        </g>
        <HandDrawnMapShip x={596} y={308} />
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
              stroke={isVisited ? '#9A4126' : '#BDB4A5'}
              strokeWidth={isVisited ? 0.7 : 0.55}
              vectorEffect="non-scaling-stroke"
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
              r={baseDotRadius}
              stroke="#FBF9F4"
              strokeWidth={dotStroke}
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
  focusedContinent = null,
  onClearContinentFocus,
  onSelectVisitedCountry,
}: WorldMapCardProps) {
  const [hoveredCountry, setHoveredCountry] = useState<CountryInfo | null>(null)
  const [isTouchActive, setIsTouchActive] = useState(false)
  const [transform, setTransform] = useState<MapTransform>(IDENTITY_TRANSFORM)
  const [isDragging, setIsDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  const pendingClientRef = useRef<{ x: number; y: number } | null>(null)
  const moveRafRef = useRef<number | null>(null)
  const hoveredCodeRef = useRef<string | null>(null)
  const lastPointerTypeRef = useRef<'mouse' | 'touch'>('mouse')
  const transformRef = useRef<MapTransform>(transform)
  const dotRadiusScaleRef = useRef<number>(1)

  const dragRef = useRef<{
    pointerId: number
    startClientX: number
    startClientY: number
    startTx: number
    startTy: number
    moved: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)
  const pinchRef = useRef<{
    startDist: number
    startTransform: MapTransform
    midSvgX: number
    midSvgY: number
  } | null>(null)

  transformRef.current = transform
  dotRadiusScaleRef.current = Math.pow(transform.k, 0.55)

  useEffect(() => {
    if (focusedContinent) {
      setTransform(CONTINENT_TRANSFORMS[focusedContinent])
    } else {
      setTransform(IDENTITY_TRANSFORM)
    }
  }, [focusedContinent])

  useEffect(() => {
    return () => {
      if (moveRafRef.current !== null) {
        window.cancelAnimationFrame(moveRafRef.current)
      }
    }
  }, [])

  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current
    if (!svg) return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 }
    const rect = svg.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      return { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 }
    }
    return {
      x: ((clientX - rect.left) / rect.width) * SVG_WIDTH,
      y: ((clientY - rect.top) / rect.height) * SVG_HEIGHT,
    }
  }, [])

  const zoomAtSvgPoint = useCallback((factor: number, svgX: number, svgY: number) => {
    setTransform((prev) => {
      const nextK = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.k * factor))
      if (nextK <= 1.001) return IDENTITY_TRANSFORM
      const worldX = (svgX - prev.tx) / prev.k
      const worldY = (svgY - prev.ty) / prev.k
      return clampTransform({
        k: nextK,
        tx: svgX - worldX * nextK,
        ty: svgY - worldY * nextK,
      })
    })
  }, [])

  const setDomHoverState = useCallback((code: string | null) => {
    const svg = svgRef.current
    const prev = hoveredCodeRef.current
    if (prev === code) return

    const scale = dotRadiusScaleRef.current
    if (svg && prev) {
      svg.querySelectorAll(`[data-code="${prev}"]`).forEach((el) => {
        el.classList.remove('is-hovered')
        if (el.tagName.toLowerCase() === 'circle') {
          el.setAttribute('r', String(3.6 / scale))
        }
      })
    }

    hoveredCodeRef.current = code

    if (svg && code) {
      svg.querySelectorAll(`[data-code="${code}"]`).forEach((el) => {
        el.classList.add('is-hovered')
        if (el.tagName.toLowerCase() === 'circle') {
          el.setAttribute('r', String(5 / scale))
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

  const handlePointerDownSvg = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    lastPointerTypeRef.current = e.pointerType === 'touch' ? 'touch' : 'mouse'
    if (e.pointerType === 'touch') return
    if (e.button !== 0 || transformRef.current.k <= 1.02) return

    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startTx: transformRef.current.tx,
      startTy: transformRef.current.ty,
      moved: false,
    }
    suppressClickRef.current = false
  }, [])

  const handlePointerMoveWrapper = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const svg = svgRef.current
    if (!svg) return

    const dx = e.clientX - drag.startClientX
    const dy = e.clientY - drag.startClientY
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true
      suppressClickRef.current = true
      setIsDragging(true)
      setDomHoverState(null)
      setHoveredCountry(null)
    }
    if (!drag.moved) return

    const rect = svg.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const ratioX = SVG_WIDTH / rect.width
    const ratioY = SVG_HEIGHT / rect.height

    setTransform(
      clampTransform({
        k: transformRef.current.k,
        tx: drag.startTx + dx * ratioX,
        ty: drag.startTy + dy * ratioY,
      })
    )
  }

  const endPointerDrag = () => {
    if (dragRef.current) {
      dragRef.current = null
      setIsDragging(false)
    }
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const [t1, t2] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      const mid = clientToSvgPoint(
        (t1.clientX + t2.clientX) / 2,
        (t1.clientY + t2.clientY) / 2
      )
      pinchRef.current = {
        startDist: Math.max(10, dist),
        startTransform: transformRef.current,
        midSvgX: mid.x,
        midSvgY: mid.y,
      }
      setIsDragging(true)
      setDomHoverState(null)
      setHoveredCountry(null)
    } else if (e.touches.length === 1 && transformRef.current.k > 1.02) {
      const t = e.touches[0]
      dragRef.current = {
        pointerId: -1,
        startClientX: t.clientX,
        startClientY: t.clientY,
        startTx: transformRef.current.tx,
        startTy: transformRef.current.ty,
        moved: false,
      }
      suppressClickRef.current = false
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const [t1, t2] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
      const { startDist, startTransform, midSvgX, midSvgY } = pinchRef.current
      const nextK = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, startTransform.k * (dist / startDist))
      )
      const worldX = (midSvgX - startTransform.tx) / startTransform.k
      const worldY = (midSvgY - startTransform.ty) / startTransform.k
      setTransform(
        clampTransform({
          k: nextK,
          tx: midSvgX - worldX * nextK,
          ty: midSvgY - worldY * nextK,
        })
      )
      suppressClickRef.current = true
      return
    }

    if (e.touches.length === 1 && dragRef.current?.pointerId === -1) {
      const t = e.touches[0]
      const drag = dragRef.current
      const svg = svgRef.current
      if (!svg) return
      const dx = t.clientX - drag.startClientX
      const dy = t.clientY - drag.startClientY
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true
        suppressClickRef.current = true
        setIsDragging(true)
        setDomHoverState(null)
        setHoveredCountry(null)
      }
      if (!drag.moved) return
      const rect = svg.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      setTransform(
        clampTransform({
          k: transformRef.current.k,
          tx: drag.startTx + dx * (SVG_WIDTH / rect.width),
          ty: drag.startTy + dy * (SVG_HEIGHT / rect.height),
        })
      )
    }
  }

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current = null
    }
    if (e.touches.length === 0) {
      dragRef.current = null
      setIsDragging(false)
    }
  }

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const pt = clientToSvgPoint(e.clientX, e.clientY)
    if (transformRef.current.k >= 4.9) {
      setTransform(IDENTITY_TRANSFORM)
      onClearContinentFocus?.()
    } else {
      zoomAtSvgPoint(1.8, pt.x, pt.y)
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      isDragging ||
      hoveredCodeRef.current === null ||
      lastPointerTypeRef.current === 'touch'
    ) {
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
      if (lastPointerTypeRef.current === 'touch' || dragRef.current?.moved) return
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
      if (suppressClickRef.current) {
        suppressClickRef.current = false
        return
      }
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
  const isZoomedOrFocused = transform.k > 1.05 || focusedContinent !== null

  const handleReset = () => {
    setTransform(IDENTITY_TRANSFORM)
    onClearContinentFocus?.()
  }

  return (
    <div
      ref={containerRef}
      className="card-editorial relative flex h-full flex-col justify-center overflow-hidden rounded-2xl px-4 pb-6 pt-9 sm:px-6 sm:pb-7 sm:pt-10"
      style={{ touchAction: transform.k > 1.02 ? 'none' : 'pan-y pinch-zoom' }}
      onPointerMove={handlePointerMoveWrapper}
      onPointerUp={endPointerDrag}
      onPointerCancel={endPointerDrag}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onDoubleClick={handleDoubleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        endPointerDrag()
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
      {/* Subtle warm-vellum radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(218,208,191,0.26)_100%)]"
      />

      {/* Antique atlas double-line inner frame + corner marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#E5DDD0] sm:inset-3.5"
      >
        <div className="absolute inset-[3px] rounded-[9px] border border-[#EDE7DC]" />
        <HandDrawnAtlasCorner className="absolute -left-px -top-px h-3.5 w-3.5" />
        <HandDrawnAtlasCorner className="absolute -right-px -top-px h-3.5 w-3.5 rotate-90" />
        <HandDrawnAtlasCorner className="absolute -bottom-px -right-px h-3.5 w-3.5 rotate-180" />
        <HandDrawnAtlasCorner className="absolute -bottom-px -left-px h-3.5 w-3.5 -rotate-90" />
      </div>

      {/* Top-left editorial atlas masthead */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-5 top-4 z-10 select-none sm:left-6 sm:top-5"
      >
        <div className="font-serif-editorial text-xs font-semibold tracking-[0.22em] text-[#5C544B] sm:text-[13px]">
          WORLD ATLAS
        </div>
      </div>

      <WorldMapSvg
        visitedCodeSet={visitedCodeSet}
        tripsByCountry={tripsByCountry}
        transform={transform}
        isDragging={isDragging}
        svgRef={svgRef}
        onPointerDownSvg={handlePointerDownSvg}
        onHoverCode={handleHoverCode}
        onTapOrClickCode={handleTapOrClickCode}
      />

      <HandDrawnCompassRose className="pointer-events-none absolute bottom-4 left-5 h-12 w-12 select-none opacity-80 sm:bottom-5 sm:left-6 sm:h-16 sm:w-16" />

      {/* Hand-drawn top-right zoom controls */}
      <div
        className="absolute right-5 top-4 z-10 flex flex-col gap-1.5 sm:right-6 sm:top-5"
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => zoomAtSvgPoint(1.5, SVG_WIDTH / 2, SVG_HEIGHT / 2)}
          disabled={transform.k >= MAX_SCALE - 0.05}
          className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF9F4]/92 text-[#3A3530] transition hover:bg-[#F6F3EC] hover:text-[#C65B3B] disabled:opacity-35"
          title="放大地图"
          aria-label="放大世界地图"
        >
          <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
          <HandDrawnPlusIcon className="relative h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (transform.k / 1.5 <= 1.05) {
              handleReset()
            } else {
              zoomAtSvgPoint(1 / 1.5, SVG_WIDTH / 2, SVG_HEIGHT / 2)
            }
          }}
          disabled={transform.k <= 1.02}
          className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF9F4]/92 text-[#3A3530] transition hover:bg-[#F6F3EC] hover:text-[#C65B3B] disabled:opacity-35"
          title="缩小地图"
          aria-label="缩小世界地图"
        >
          <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
          <HandDrawnMinusIcon className="relative h-3.5 w-3.5" />
        </button>
        {isZoomedOrFocused && (
          <button
            type="button"
            onClick={handleReset}
            className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF9F4]/92 text-[#C65B3B] transition hover:bg-[#F6F3EC]"
            title="复位全球视图"
            aria-label="复位全球视图"
          >
            <HandDrawnZoomFrame className="pointer-events-none absolute inset-0 h-full w-full" />
            <HandDrawnResetIcon className="relative h-3.5 w-3.5" />
          </button>
        )}
      </div>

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
