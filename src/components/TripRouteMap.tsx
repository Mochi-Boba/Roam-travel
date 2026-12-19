import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Compass, Expand, Maximize2, Minus, Plus, X } from 'lucide-react'
import type { TravelTrip, TripDay } from '../types/travel'
import { getThumbSrc } from '../utils/imageUrl'
import type { SightPhotoMatch } from '../utils/sightPhotoMatch'
import {
  buildCurvedLatLngs,
  computeLabelRect,
  createWaypointIcon,
  estimatePillWidth,
  rectsOverlap,
  type LabelPos,
  type ScreenRect,
} from '../utils/tripMapHelpers'

interface TripRouteMapProps {
  trip: TravelTrip
  selectedDay: number | null
  photoBySightId?: Map<string, SightPhotoMatch>
  hoveredSightId?: string | null
  focusedSightRequest?: { sightId: string; seq: number } | null
  isVisible?: boolean
  isDark?: boolean
  onResetOverview: () => void
  onMapPickDay: (day: number) => void
  onOpenSightPhoto?: (day: TripDay, photoIndex: number) => void
  className?: string
}

const EMPTY_SIGHT_PHOTO_MAP = new Map<string, SightPhotoMatch>()

const OVERVIEW_MAX_ZOOM = 7
const ESRI_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
const CARTO_FALLBACK_URL =
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'
const CARTO_DARK_URL =
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export const TripRouteMap = memo(function TripRouteMap({
  trip,
  selectedDay,
  photoBySightId = EMPTY_SIGHT_PHOTO_MAP,
  hoveredSightId = null,
  focusedSightRequest = null,
  isVisible = true,
  isDark = false,
  onResetOverview,
  onMapPickDay,
  onOpenSightPhoto,
  className = '',
}: TripRouteMapProps) {
  const mapData = trip.mapData
  const tileMaxNativeZoom = trip.countryCodes.includes('KR') ? 13 : 16
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)
  const routeLayerRef = useRef<L.LayerGroup | null>(null)
  const markerLayerRef = useRef<L.LayerGroup | null>(null)
  const sightLayerRef = useRef<L.LayerGroup | null>(null)
  const hasFittedInitialRef = useRef(false)
  const needsRefitOnShowRef = useRef(false)
  const prevVisibleRef = useRef(isVisible)
  const selectedSightIdRef = useRef<string | null>(null)
  const onMapPickDayRef = useRef(onMapPickDay)
  const onOpenSightPhotoRef = useRef(onOpenSightPhoto)
  onMapPickDayRef.current = onMapPickDay
  onOpenSightPhotoRef.current = onOpenSightPhoto

  const [zoomLevel, setZoomLevel] = useState<number>(6)
  const [selectedSightId, setSelectedSightId] = useState<string | null>(null)
  const [usingFallbackTiles, setUsingFallbackTiles] = useState(false)
  const [fallbackErrorCount, setFallbackErrorCount] = useState(0)

  selectedSightIdRef.current = selectedSightId

  const primaryWaypoints = useMemo(
    () => (mapData ? mapData.waypoints.filter((w) => w.kind !== 'sight') : []),
    [mapData]
  )

  const hotelWaypoints = useMemo(
    () => (mapData ? mapData.waypoints.filter((w) => w.kind === 'hotel') : []),
    [mapData]
  )

  const sightWaypoints = useMemo(
    () => (mapData ? mapData.waypoints.filter((w) => w.kind === 'sight') : []),
    [mapData]
  )

  const curvedSegments = useMemo(
    () =>
      mapData
        ? mapData.segments.map((seg) => ({
            seg,
            pts: buildCurvedLatLngs(
              seg.from,
              seg.to,
              seg.mode === 'train' ? -1.4 : 1
            ),
          }))
        : [],
    [mapData]
  )

  const validTripDaySet = useMemo(
    () => new Set(trip.days.map((d) => d.day)),
    [trip.days]
  )

  const activeDayObj = useMemo(
    () =>
      selectedDay !== null
        ? trip.days.find((d) => d.day === selectedDay) ?? null
        : null,
    [trip.days, selectedDay]
  )

  const activeDaySights = useMemo(() => {
    if (selectedDay === null) return []
    return sightWaypoints.filter((w) => w.dayNumbers?.includes(selectedDay))
  }, [sightWaypoints, selectedDay])

  const isCityWalkDay = useMemo(() => {
    if (!mapData || selectedDay === null || activeDaySights.length === 0) {
      return false
    }
    return mapData.segments.filter((s) => s.day === selectedDay).length === 0
  }, [mapData, selectedDay, activeDaySights.length])

  const selectedSightMatch = useMemo(() => {
    if (!selectedSightId) return null
    const wp = sightWaypoints.find((w) => w.id === selectedSightId)
    const match = photoBySightId.get(selectedSightId)
    if (!wp || !match) return null
    return { wp, match }
  }, [selectedSightId, sightWaypoints, photoBySightId])

  // Clear selected landmark when switching days or trips
  useEffect(() => {
    setSelectedSightId(null)
  }, [selectedDay, trip.id])

  // Initialize Leaflet map + ResizeObserver (tile layer managed in dedicated effect)
  useEffect(() => {
    if (!containerRef.current || !mapData) return

    setUsingFallbackTiles(false)
    setFallbackErrorCount(0)

    const map = L.map(containerRef.current, {
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: true,
    })

    const routeLayer = L.layerGroup().addTo(map)
    const markerLayer = L.layerGroup().addTo(map)
    const sightLayer = L.layerGroup().addTo(map)

    mapRef.current = map
    routeLayerRef.current = routeLayer
    markerLayerRef.current = markerLayer
    sightLayerRef.current = sightLayer
    hasFittedInitialRef.current = false
    needsRefitOnShowRef.current = false

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom())
    })
    map.on('click', () => {
      setSelectedSightId(null)
    })

    let resizeRafId: number | null = null
    const observer =
      typeof ResizeObserver !== 'undefined' && wrapperRef.current
        ? new ResizeObserver(() => {
            if (resizeRafId !== null) return
            resizeRafId = window.requestAnimationFrame(() => {
              resizeRafId = null
              map.invalidateSize({ animate: false })
            })
          })
        : null
    if (observer && wrapperRef.current) {
      observer.observe(wrapperRef.current)
    }

    return () => {
      observer?.disconnect()
      if (resizeRafId !== null) {
        window.cancelAnimationFrame(resizeRafId)
      }
      map.remove()
      mapRef.current = null
      tileLayerRef.current = null
      routeLayerRef.current = null
      markerLayerRef.current = null
      sightLayerRef.current = null
    }
  }, [trip.id, mapData])

  // Manage basemap tile layer cleanly on theme switch or Esri fallback (keeps pan/zoom!)
  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapData) return

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current)
      tileLayerRef.current = null
    }

    if (isDark) {
      const darkLayer = L.tileLayer(CARTO_DARK_URL, {
        subdomains: 'abcd',
        maxZoom: 18,
        maxNativeZoom: 18,
        minZoom: 2,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      })
      darkLayer.on('tileerror', () => {
        setFallbackErrorCount((c) => c + 1)
      })
      darkLayer.on('tileload', () => {
        setFallbackErrorCount(0)
      })
      darkLayer.addTo(map)
      tileLayerRef.current = darkLayer
      return
    }

    if (usingFallbackTiles) {
      const fallbackLayer = L.tileLayer(CARTO_FALLBACK_URL, {
        subdomains: 'abcd',
        maxZoom: 18,
        maxNativeZoom: 18,
        minZoom: 2,
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      })
      fallbackLayer.on('tileerror', () => {
        setFallbackErrorCount((c) => c + 1)
      })
      fallbackLayer.on('tileload', () => {
        setFallbackErrorCount(0)
      })
      fallbackLayer.addTo(map)
      tileLayerRef.current = fallbackLayer
      return
    }

    const esriLayer = L.tileLayer(ESRI_TILE_URL, {
      maxZoom: 18,
      maxNativeZoom: tileMaxNativeZoom,
      minZoom: 2,
      attribution:
        'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap contributors',
    })
    let consecutiveErrors = 0
    let cumulativeErrors = 0
    let switched = false
    esriLayer.on('tileerror', () => {
      if (switched) return
      consecutiveErrors += 1
      cumulativeErrors += 1
      if (consecutiveErrors >= 4 || cumulativeErrors >= 6) {
        switched = true
        setUsingFallbackTiles(true)
      }
    })
    esriLayer.on('tileload', () => {
      consecutiveErrors = 0
    })
    esriLayer.addTo(map)
    tileLayerRef.current = esriLayer
  }, [trip.id, mapData, tileMaxNativeZoom, isDark, usingFallbackTiles])

  const computeFocusTarget = useCallback((): {
    bounds: L.LatLngBounds
    maxZoom: number
  } | null => {
    if (!mapData) return null
    const focusCoords: Array<[number, number]> = []
    if (selectedDay === null) {
      primaryWaypoints.forEach((w) => focusCoords.push(w.coords))
    } else {
      if (activeDayObj?.mapFocusCoords?.length) {
        focusCoords.push(...activeDayObj.mapFocusCoords)
      }
      mapData.segments
        .filter((s) => s.day === selectedDay)
        .forEach((s) => {
          focusCoords.push(s.from, s.to)
        })
      mapData.waypoints
        .filter((w) => w.dayNumbers?.includes(selectedDay))
        .forEach((w) => focusCoords.push(w.coords))
    }
    if (focusCoords.length === 0) return null
    const maxZoom = isCityWalkDay
      ? Math.min(14, tileMaxNativeZoom)
      : selectedDay === null
        ? OVERVIEW_MAX_ZOOM
        : 10
    return { bounds: L.latLngBounds(focusCoords), maxZoom }
  }, [mapData, primaryWaypoints, selectedDay, activeDayObj, isCityWalkDay, tileMaxNativeZoom])

  // Draw route segments & glide camera when selectedDay changes
  useEffect(() => {
    const map = mapRef.current
    const routeLayer = routeLayerRef.current
    if (!map || !routeLayer || !mapData) return

    routeLayer.clearLayers()

    if (!isCityWalkDay) {
      curvedSegments.forEach(({ seg, pts }) => {
        const isHighlighted = selectedDay === null || seg.day === selectedDay

        const polyline = L.polyline(pts, {
          color: isDark ? '#E57A58' : '#C65B3B',
          weight: isHighlighted ? 3.2 : 2,
          opacity: isHighlighted ? 0.92 : 0.22,
          lineCap: 'round',
        })

        const tooltipText =
          seg.day > 0
            ? `Day ${String(seg.day).padStart(2, '0')} · ${escapeHtml(seg.label)}`
            : escapeHtml(seg.label)

        polyline.bindTooltip(
          `<div style="font-weight:600;">${tooltipText}</div>`,
          { sticky: true, className: 'roam-leaflet-tooltip' }
        )
        if (seg.day > 0) {
          polyline.on('click', () => {
            onMapPickDayRef.current(seg.day)
          })
        }
        polyline.addTo(routeLayer)
      })
    }

    if (!isVisible) {
      needsRefitOnShowRef.current = true
      return
    }

    const target = computeFocusTarget()
    if (target) {
      if (!hasFittedInitialRef.current) {
        map.fitBounds(target.bounds, {
          padding: [46, 46],
          maxZoom: target.maxZoom,
        })
        hasFittedInitialRef.current = true
        setZoomLevel(map.getZoom())
      } else {
        map.flyToBounds(target.bounds, {
          padding: [46, 46],
          maxZoom: target.maxZoom,
          duration: 0.65,
        })
      }
    }
  }, [mapData, curvedSegments, selectedDay, isCityWalkDay, isVisible, isDark, computeFocusTarget])

  // Keep-alive mobile sheet: invalidate & refit when reopening
  useEffect(() => {
    const wasVisible = prevVisibleRef.current
    prevVisibleRef.current = isVisible
    if (!wasVisible && isVisible && mapRef.current && mapData) {
      const map = mapRef.current
      const refit = needsRefitOnShowRef.current
      needsRefitOnShowRef.current = false
      window.requestAnimationFrame(() => {
        map.invalidateSize({ animate: false })
        if (!refit) return
        const target = computeFocusTarget()
        if (target) {
          map.fitBounds(target.bounds, {
            padding: [46, 46],
            maxZoom: target.maxZoom,
          })
          setZoomLevel(map.getZoom())
        }
      })
    }
  }, [isVisible, mapData, computeFocusTarget])

  // External locate request from photo card's map-pin button
  useEffect(() => {
    if (!focusedSightRequest) return
    const wp = sightWaypoints.find((w) => w.id === focusedSightRequest.sightId)
    if (!wp) return

    setSelectedSightId(wp.id)
    const map = mapRef.current
    if (!map || !isVisible) return

    window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false })
      const targetZoom = Math.max(map.getZoom(), Math.min(14, tileMaxNativeZoom))
      map.flyTo(wp.coords, targetZoom, { duration: 0.55 })
    })
  }, [focusedSightRequest, sightWaypoints, isVisible, tileMaxNativeZoom])

  const showDetailedHotels = zoomLevel >= 11

  const markerVisibilityKey = useMemo(() => {
    const labelFlags = primaryWaypoints
      .filter((wp) => wp.minLabelZoom != null)
      .map((wp) => (zoomLevel >= wp.minLabelZoom! ? '1' : '0'))
      .join('')
    return `${showDetailedHotels ? '1' : '0'}|${labelFlags}`
  }, [primaryWaypoints, showDetailedHotels, zoomLevel])

  // Draw city / transfer / hotel markers cleanly without label overlap
  useEffect(() => {
    const markerLayer = markerLayerRef.current
    if (!markerLayer || !mapData) return

    markerLayer.clearLayers()

    primaryWaypoints.forEach((wp) => {
      const isSelectedDayWp =
        selectedDay !== null && (wp.dayNumbers?.includes(selectedDay) ?? false)

      if (
        wp.kind === 'hotel' &&
        !showDetailedHotels &&
        !(isCityWalkDay && isSelectedDayWp)
      ) {
        return
      }
      if (wp.kind === 'city' && showDetailedHotels && wp.hasHotel) {
        return
      }

      const isActive = selectedDay === null || isSelectedDayWp
      const showLabel =
        wp.minLabelZoom != null
          ? zoomLevel >= wp.minLabelZoom || isSelectedDayWp
          : true

      const marker = L.marker(wp.coords, {
        icon: createWaypointIcon(wp, {
          showLabel,
          showHotelBadge: !showDetailedHotels,
        }),
        opacity: isActive ? 1 : 0.34,
        zIndexOffset: wp.kind === 'hotel' ? 300 : wp.kind === 'transfer' ? 200 : 100,
      })

      const usableDays = (wp.dayNumbers ?? []).filter((d) => validTripDaySet.has(d))
      const dayInfo =
        usableDays.length > 0
          ? `Day ${usableDays.map((d) => String(d).padStart(2, '0')).join(' / ')}`
          : ''

      marker.bindTooltip(
        `<div>
          <div style="font-weight:700;color:var(--ink-1);">${escapeHtml(wp.name)}</div>
          ${wp.subtitle ? `<div style="color:var(--ink-3);font-size:11px;margin-top:2px;">${escapeHtml(wp.subtitle)}</div>` : ''}
          ${dayInfo ? `<div style="color:var(--accent);font-size:10px;margin-top:2px;font-weight:600;">${dayInfo}</div>` : ''}
        </div>`,
        { direction: 'top', offset: [0, -8], className: 'roam-leaflet-tooltip' }
      )

      if (usableDays.length > 0) {
        marker.on('click', (e) => {
          L.DomEvent.stopPropagation(e)
          const currentIdx =
            selectedDay !== null ? usableDays.indexOf(selectedDay) : -1
          const nextDay =
            currentIdx >= 0
              ? usableDays[(currentIdx + 1) % usableDays.length]
              : usableDays[0]
          onMapPickDayRef.current(nextDay)
        })
      }

      marker.addTo(markerLayer)
    })
  }, [mapData, primaryWaypoints, selectedDay, markerVisibilityKey, showDetailedHotels, isCityWalkDay, validTripDaySet])

  // Draw city sight pins with screen-space label collision avoidance & photo linkage
  useEffect(() => {
    const map = mapRef.current
    const sightLayer = sightLayerRef.current
    if (!map || !sightLayer || !mapData) return
    sightLayer.clearLayers()

    const visibleSights = sightWaypoints.filter((w) => {
      if (selectedDay !== null) {
        return w.dayNumbers?.includes(selectedDay) ?? false
      }
      return zoomLevel >= 12
    })
    if (visibleSights.length === 0) return

    const zoom = map.getZoom()
    const occupiedRects: ScreenRect[] = []

    // 1. Reserve space for visible hotel badges & right-side labels
    hotelWaypoints.forEach((wp) => {
      const isSelectedDayWp =
        selectedDay !== null && (wp.dayNumbers?.includes(selectedDay) ?? false)
      if (!showDetailedHotels && !(isCityWalkDay && isSelectedDayWp)) return
      const pt = map.project(wp.coords, zoom)
      occupiedRects.push({
        left: pt.x - 14,
        top: pt.y - 14,
        right: pt.x + 14,
        bottom: pt.y + 14,
      })
      const hotelLabelWidth = estimatePillWidth(wp.name)
      occupiedRects.push({
        left: pt.x + 16,
        top: pt.y - 12,
        right: pt.x + 16 + hotelLabelWidth,
        bottom: pt.y + 12,
      })
    })

    // 2. Reserve space for all visible sight dots so no label covers another dot
    const projectedPoints = new Map<string, L.Point>()
    visibleSights.forEach((wp) => {
      const pt = map.project(wp.coords, zoom)
      projectedPoints.set(wp.id, pt)
      occupiedRects.push({
        left: pt.x - 8,
        top: pt.y - 8,
        right: pt.x + 8,
        bottom: pt.y + 8,
      })
    })

    // 3. Process selected / hovered sight first so its label stays visible
    const activePriorityId = selectedSightId ?? hoveredSightId
    const orderedSights = [...visibleSights].sort((a, b) => {
      if (a.id === activePriorityId) return -1
      if (b.id === activePriorityId) return 1
      if (a.id === hoveredSightId) return -1
      if (b.id === hoveredSightId) return 1
      return 0
    })

    const allDirections: LabelPos[] = ['right', 'left', 'top', 'bottom']

    orderedSights.forEach((wp) => {
      const pt = projectedPoints.get(wp.id)!
      const isHighlighted = wp.id === selectedSightId || wp.id === hoveredSightId
      const preferred: LabelPos = wp.labelPos ?? 'right'
      const labelWidth = estimatePillWidth(wp.name)

      let showLabel = false
      let chosenPos: LabelPos = preferred

      if (isHighlighted) {
        showLabel = true
        chosenPos = preferred
        occupiedRects.push(computeLabelRect(pt.x, pt.y, chosenPos, labelWidth))
      } else {
        const candidates = [
          preferred,
          ...allDirections.filter((dir) => dir !== preferred),
        ]
        for (const dir of candidates) {
          const rect = computeLabelRect(pt.x, pt.y, dir, labelWidth)
          if (!occupiedRects.some((existing) => rectsOverlap(rect, existing))) {
            showLabel = true
            chosenPos = dir
            occupiedRects.push(rect)
            break
          }
        }
      }

      const marker = L.marker(wp.coords, {
        icon: createWaypointIcon(wp, {
          showLabel,
          labelPos: chosenPos,
          isSelected: isHighlighted,
        }),
        zIndexOffset: isHighlighted ? 650 : 400,
      })

      const matched = photoBySightId.get(wp.id)
      const thumbHtml = matched
        ? `<img src="${escapeHtml(getThumbSrc(matched.photo.src))}" alt="" width="168" height="105" style="width:168px;height:105px;object-fit:cover;border-radius:7px;display:block;margin-bottom:5px;background:#EAE3D7;" />`
        : ''

      marker.bindTooltip(
        `<div style="max-width:190px;">
          ${thumbHtml}
          <div style="font-weight:700;color:var(--ink-1);">${escapeHtml(wp.name)}</div>
          ${wp.subtitle ? `<div style="color:var(--ink-3);font-size:11px;margin-top:2px;white-space:normal;">${escapeHtml(wp.subtitle)}</div>` : ''}
        </div>`,
        { direction: 'top', offset: [0, -8], className: 'roam-leaflet-tooltip' }
      )

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e)
        if (selectedDay !== null && (wp.dayNumbers?.includes(selectedDay) ?? false)) {
          if (selectedSightIdRef.current === wp.id && matched) {
            onOpenSightPhotoRef.current?.(matched.day, matched.photoIndex)
            return
          }
          setSelectedSightId(wp.id)
          map.panTo(wp.coords, { animate: true, duration: 0.4 })
        } else if (wp.dayNumbers && wp.dayNumbers.length > 0) {
          onMapPickDayRef.current(wp.dayNumbers[0])
        }
      })

      marker.addTo(sightLayer)
    })
  }, [
    mapData,
    hotelWaypoints,
    sightWaypoints,
    photoBySightId,
    selectedDay,
    zoomLevel,
    selectedSightId,
    hoveredSightId,
    showDetailedHotels,
    isCityWalkDay,
  ])

  if (!mapData) return null

  const handleResetView = () => {
    const wasDayView = selectedDay !== null
    onResetOverview()
    if (wasDayView) return
    const map = mapRef.current
    if (!map) return
    const coords = primaryWaypoints.map((w) => w.coords)
    if (coords.length > 0) {
      map.flyToBounds(L.latLngBounds(coords), {
        padding: [46, 46],
        maxZoom: OVERVIEW_MAX_ZOOM,
        duration: 0.65,
      })
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] shadow-sm ${className}`}
    >
      <div ref={containerRef} className="roam-leaflet-map z-0 h-full w-full" />

      {/* Floating top-left synced status badge */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-[450] inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] px-3 py-1.5 text-xs font-medium text-[var(--ink-1)] shadow-sm backdrop-blur-sm">
        <Compass className="h-3.5 w-3.5 text-[var(--accent)]" />
        {activeDayObj ? (
          <span className="tabular-nums">
            Day {String(activeDayObj.day).padStart(2, '0')} · {activeDayObj.date}
          </span>
        ) : (
          <span>全景路线</span>
        )}
      </div>

      {/* Floating top-right zoom & reset controls */}
      <div className="absolute right-3.5 top-3.5 z-[450] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] text-[var(--ink-1)] shadow-sm transition hover:bg-[var(--bg-subtle)]"
          title="放大"
          aria-label="放大地图"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] text-[var(--ink-1)] shadow-sm transition hover:bg-[var(--bg-subtle)]"
          title="缩小"
          aria-label="缩小地图"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] text-[var(--accent)] shadow-sm transition hover:bg-[var(--bg-subtle)]"
          title="回到全景"
          aria-label="回到全景路线"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Selected sight mini preview card (click to open full photo in Lightbox) */}
      {selectedSightMatch && (
        <div className="absolute bottom-8 left-3.5 z-[460] w-[210px] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] shadow-lg backdrop-blur-sm">
          <button
            type="button"
            onClick={() =>
              onOpenSightPhoto?.(
                selectedSightMatch.match.day,
                selectedSightMatch.match.photoIndex
              )
            }
            className="group block w-full text-left"
          >
            <div className="relative h-28 w-full overflow-hidden bg-[var(--bg-media)]">
              <img
                src={getThumbSrc(selectedSightMatch.match.photo.src)}
                alt={selectedSightMatch.wp.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                <Expand className="h-2.5 w-2.5" />
                大图
              </span>
            </div>
            <div className="px-2.5 py-2">
              <div className="truncate text-xs font-semibold text-[var(--ink-1)]">
                {selectedSightMatch.wp.name}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setSelectedSightId(null)
            }}
            aria-label="关闭地标预览"
            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {(isDark || usingFallbackTiles) && fallbackErrorCount >= 4 && (
        <div className="pointer-events-none absolute bottom-8 left-3.5 z-[450] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] px-3 py-1 text-[11px] text-[var(--ink-3)] shadow-sm backdrop-blur-sm">
          底图瓦片加载较慢，路线与地标仍可正常浏览
        </div>
      )}
    </div>
  )
})
