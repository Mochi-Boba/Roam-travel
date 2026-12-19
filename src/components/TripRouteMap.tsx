import { memo, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Compass, Maximize2, Minus, Plus } from 'lucide-react'
import type { TravelTrip } from '../types/travel'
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
  onResetOverview: () => void
  onMapPickDay: (day: number) => void
  className?: string
}

const OVERVIEW_MAX_ZOOM = 7

export const TripRouteMap = memo(function TripRouteMap({
  trip,
  selectedDay,
  onResetOverview,
  onMapPickDay,
  className = '',
}: TripRouteMapProps) {
  const mapData = trip.mapData
  const tileMaxNativeZoom = trip.countryCodes.includes('KR') ? 13 : 16
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const routeLayerRef = useRef<L.LayerGroup | null>(null)
  const markerLayerRef = useRef<L.LayerGroup | null>(null)
  const sightLayerRef = useRef<L.LayerGroup | null>(null)
  const hasFittedInitialRef = useRef(false)
  const onMapPickDayRef = useRef(onMapPickDay)
  onMapPickDayRef.current = onMapPickDay

  const [zoomLevel, setZoomLevel] = useState<number>(6)
  const [selectedSightId, setSelectedSightId] = useState<string | null>(null)
  const [tileErrorCount, setTileErrorCount] = useState<number>(0)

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

  // Clear selected landmark when switching days or trips
  useEffect(() => {
    setSelectedSightId(null)
  }, [selectedDay, trip.id])

  // Initialize Leaflet map + ResizeObserver
  useEffect(() => {
    if (!containerRef.current || !mapData) return

    setTileErrorCount(0)

    const map = L.map(containerRef.current, {
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: true,
    })

    const tileLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
        maxNativeZoom: tileMaxNativeZoom,
        minZoom: 2,
        attribution:
          'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap contributors',
      }
    )
    tileLayer.on('tileerror', () => {
      setTileErrorCount((c) => c + 1)
    })
    tileLayer.on('tileload', () => {
      setTileErrorCount(0)
    })
    tileLayer.addTo(map)

    const routeLayer = L.layerGroup().addTo(map)
    const markerLayer = L.layerGroup().addTo(map)
    const sightLayer = L.layerGroup().addTo(map)

    mapRef.current = map
    routeLayerRef.current = routeLayer
    markerLayerRef.current = markerLayer
    sightLayerRef.current = sightLayer
    hasFittedInitialRef.current = false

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
      routeLayerRef.current = null
      markerLayerRef.current = null
      sightLayerRef.current = null
    }
  }, [trip.id, mapData, tileMaxNativeZoom])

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
          color: '#C65B3B',
          weight: isHighlighted ? 3.2 : 2,
          opacity: isHighlighted ? 0.92 : 0.2,
          lineCap: 'round',
        })

        const tooltipText =
          seg.day > 0
            ? `Day ${String(seg.day).padStart(2, '0')} · ${seg.label}`
            : seg.label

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

    if (focusCoords.length > 0) {
      const bounds = L.latLngBounds(focusCoords)
      const maxZoom = isCityWalkDay
        ? Math.min(14, tileMaxNativeZoom)
        : selectedDay === null
          ? OVERVIEW_MAX_ZOOM
          : 10
      if (!hasFittedInitialRef.current) {
        map.fitBounds(bounds, {
          padding: [46, 46],
          maxZoom,
        })
        hasFittedInitialRef.current = true
        setZoomLevel(map.getZoom())
      } else {
        map.flyToBounds(bounds, {
          padding: [46, 46],
          maxZoom,
          duration: 0.65,
        })
      }
    }
  }, [mapData, primaryWaypoints, curvedSegments, selectedDay, activeDayObj, isCityWalkDay, tileMaxNativeZoom])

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
          <div style="font-weight:700;color:#1E1B18;">${wp.name}</div>
          ${wp.subtitle ? `<div style="color:#6E665C;font-size:11px;margin-top:2px;">${wp.subtitle}</div>` : ''}
          ${dayInfo ? `<div style="color:#C65B3B;font-size:10px;margin-top:2px;font-weight:600;">${dayInfo}</div>` : ''}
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapData, primaryWaypoints, selectedDay, markerVisibilityKey, showDetailedHotels, isCityWalkDay, validTripDaySet])

  // Draw city sight pins with screen-space label collision avoidance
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
    const showDetailedHotels = zoomLevel >= 11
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

    // 3. Process selected sight first so its label always stays visible
    const orderedSights = [...visibleSights].sort((a, b) => {
      if (a.id === selectedSightId) return -1
      if (b.id === selectedSightId) return 1
      return 0
    })

    const allDirections: LabelPos[] = ['right', 'left', 'top', 'bottom']

    orderedSights.forEach((wp) => {
      const pt = projectedPoints.get(wp.id)!
      const isSelected = wp.id === selectedSightId
      const preferred: LabelPos = wp.labelPos ?? 'right'
      const labelWidth = estimatePillWidth(wp.name)

      let showLabel = false
      let chosenPos: LabelPos = preferred

      if (isSelected) {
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
          isSelected,
        }),
        zIndexOffset: isSelected ? 650 : 400,
      })

      marker.bindTooltip(
        `<div>
          <div style="font-weight:700;color:#1E1B18;">${wp.name}</div>
          ${wp.subtitle ? `<div style="color:#6E665C;font-size:11px;margin-top:2px;">${wp.subtitle}</div>` : ''}
        </div>`,
        { direction: 'top', offset: [0, -8], className: 'roam-leaflet-tooltip' }
      )

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e)
        if (selectedDay !== null && (wp.dayNumbers?.includes(selectedDay) ?? false)) {
          setSelectedSightId((prev) => {
            const next = prev === wp.id ? null : wp.id
            if (next) {
              map.panTo(wp.coords, { animate: true, duration: 0.4 })
            }
            return next
          })
        } else if (wp.dayNumbers && wp.dayNumbers.length > 0) {
          onMapPickDayRef.current(wp.dayNumbers[0])
        }
      })

      marker.addTo(sightLayer)
    })
  }, [mapData, hotelWaypoints, sightWaypoints, selectedDay, zoomLevel, selectedSightId, isCityWalkDay])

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
      className={`relative h-full w-full overflow-hidden rounded-2xl border border-[#E5DFD3] bg-[#EFEAE0] shadow-sm ${className}`}
    >
      <div ref={containerRef} className="roam-leaflet-map z-0 h-full w-full" />

      {/* Floating top-left synced status badge */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-[450] inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] bg-[#FBF9F4]/92 px-3 py-1.5 text-xs font-medium text-[#1E1B18] shadow-sm backdrop-blur-sm">
        <Compass className="h-3.5 w-3.5 text-[#C65B3B]" />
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
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DFD3] bg-[#FBF9F4]/95 text-[#1E1B18] shadow-sm transition hover:bg-white"
          title="放大"
          aria-label="放大地图"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DFD3] bg-[#FBF9F4]/95 text-[#1E1B18] shadow-sm transition hover:bg-white"
          title="缩小"
          aria-label="缩小地图"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DFD3] bg-[#FBF9F4]/95 text-[#C65B3B] shadow-sm transition hover:bg-white"
          title="回到全景"
          aria-label="回到全景路线"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {tileErrorCount >= 4 && (
        <div className="pointer-events-none absolute bottom-8 left-3.5 z-[450] rounded-full border border-[#E5DFD3] bg-[#FBF9F4]/92 px-3 py-1 text-[11px] text-[#6E665C] shadow-sm backdrop-blur-sm">
          底图瓦片加载较慢，路线与地标仍可正常浏览
        </div>
      )}
    </div>
  )
})
