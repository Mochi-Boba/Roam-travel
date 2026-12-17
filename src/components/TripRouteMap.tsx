import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Compass, Maximize2, Minus, Plus } from 'lucide-react'
import type { MapSegment, MapWaypoint, TravelTrip } from '../types/travel'
import { detectHotelBrand } from './HotelBadge'

interface TripRouteMapProps {
  trip: TravelTrip
  selectedDay: number | null
  onResetOverview: () => void
  onMapPickDay: (day: number) => void
  className?: string
}

function buildCurvedLatLngs(
  from: [number, number],
  to: [number, number],
  offsetSign = 1
): Array<[number, number]> {
  const [lat1, lng1] = from
  const [lat2, lng2] = to
  const dLat = lat2 - lat1
  const dLng = lng2 - lng1
  const dist = Math.hypot(dLat, dLng)
  if (dist < 0.001) return [from, to]

  const midLat = (lat1 + lat2) / 2
  const midLng = (lng1 + lng2) / 2
  const bend = Math.min(0.45, dist * 0.14) * offsetSign
  const ctrlLat = midLat + (-dLng / dist) * bend
  const ctrlLng = midLng + (dLat / dist) * bend

  const pts: Array<[number, number]> = []
  const steps = 24
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const inv = 1 - t
    const lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2
    const lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2
    pts.push([lat, lng])
  }
  return pts
}

type LabelPos = NonNullable<MapWaypoint['labelPos']>

interface ScreenRect {
  left: number
  top: number
  right: number
  bottom: number
}

function getLabelPositionStyle(pos: LabelPos = 'right', offset = 18): string {
  switch (pos) {
    case 'left':
      return `right:${offset}px;top:50%;transform:translateY(-50%);`
    case 'top':
      return `bottom:${offset}px;left:50%;transform:translateX(-50%);`
    case 'bottom':
      return `top:${offset}px;left:50%;transform:translateX(-50%);`
    case 'right':
    default:
      return `left:${offset}px;top:50%;transform:translateY(-50%);`
  }
}

function rectsOverlap(a: ScreenRect, b: ScreenRect): boolean {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  )
}

function computeLabelRect(
  x: number,
  y: number,
  pos: LabelPos,
  width: number,
  height = 22,
  offset = 13
): ScreenRect {
  switch (pos) {
    case 'left':
      return { left: x - offset - width, top: y - height / 2, right: x - offset, bottom: y + height / 2 }
    case 'top':
      return { left: x - width / 2, top: y - offset - height, right: x + width / 2, bottom: y - offset }
    case 'bottom':
      return { left: x - width / 2, top: y + offset, right: x + width / 2, bottom: y + offset + height }
    case 'right':
    default:
      return { left: x + offset, top: y - height / 2, right: x + offset + width, bottom: y + height / 2 }
  }
}

function estimatePillWidth(label: string): number {
  return Math.max(44, label.length * 11 + 18)
}

function createWaypointIcon(
  wp: MapWaypoint,
  options: {
    showLabel?: boolean
    showHotelBadge?: boolean
    labelPos?: LabelPos
    isSelected?: boolean
  } = {}
): L.DivIcon {
  const {
    showLabel = true,
    showHotelBadge = false,
    labelPos,
    isSelected = false,
  } = options

  if (wp.kind === 'hotel') {
    const brand = detectHotelBrand(wp.name)
    const badgeHtml =
      brand === 'intercontinental'
        ? `<div style="width:26px;height:26px;border-radius:9999px;background:#231F1B;color:#C9A462;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #C9A462;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:11px;font-weight:700;line-height:1;">I</span></div>`
        : brand === 'holiday_inn_express'
          ? `<div style="width:26px;height:26px;border-radius:7px;background:#005A9C;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">H</div>`
          : brand === 'crowne_plaza'
            ? `<div style="width:26px;height:26px;border-radius:7px;background:#7B1F54;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;letter-spacing:-0.4px;">CP</div>`
            : brand === 'voco'
              ? `<div style="width:26px;height:26px;border-radius:7px;background:#E3A72F;color:#1E1B18;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:7.5px;font-weight:800;letter-spacing:-0.3px;">voco</div>`
              : brand === 'holiday_inn'
                ? `<div style="width:26px;height:26px;border-radius:7px;background:#2E7D47;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">H</div>`
                : brand === 'ihg'
                  ? `<div style="width:26px;height:26px;border-radius:7px;background:#D96932;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;letter-spacing:-0.3px;">IHG</div>`
                  : brand === 'clarion'
                    ? `<div style="width:26px;height:26px;border-radius:9999px;background:#1F1D1B;color:#F6F1E7;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D9C6A3;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:10.5px;font-weight:700;line-height:1;">C</span></div>`
                    : brand === 'quality'
                      ? `<div style="width:26px;height:26px;border-radius:7px;background:#1B4965;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;">Q</div>`
                      : brand === 'fosshotel'
                        ? `<div style="width:26px;height:26px;border-radius:7px;background:#1D3557;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;">F</div>`
                        : brand === 'hotel_101'
                          ? `<div style="width:26px;height:26px;border-radius:7px;background:#181818;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:8.2px;font-weight:800;letter-spacing:-0.4px;">101</div>`
                          : `<div style="width:26px;height:26px;border-radius:9999px;background:#1E1B18;color:#FBF9F4;border:2px solid #FBF9F4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(30,27,24,0.28);">宿</div>`

    return L.divIcon({
      className: '',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      html: `<div style="position:relative;width:26px;height:26px;cursor:pointer;">
        ${badgeHtml}
        ${
          showLabel
            ? `<span style="position:absolute;left:30px;top:50%;transform:translateY(-50%);white-space:nowrap;background:rgba(30,27,24,0.92);color:#FBF9F4;border-radius:9999px;padding:1px 7px;font-size:11px;font-weight:500;box-shadow:0 2px 6px rgba(30,27,24,0.16);">${wp.name}</span>`
            : ''
        }
      </div>`,
    })
  }

  if (wp.kind === 'transfer') {
    const posStyle = getLabelPositionStyle(wp.labelPos ?? 'right')
    return L.divIcon({
      className: '',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      html: `<div style="position:relative;width:14px;height:14px;cursor:pointer;">
        <span style="width:14px;height:14px;border-radius:9999px;background:#FBF9F4;border:3px solid #B87A3D;box-shadow:0 2px 6px rgba(30,27,24,0.22);display:block;"></span>
        ${
          showLabel
            ? `<span style="position:absolute;${posStyle}white-space:nowrap;background:rgba(251,249,244,0.95);color:#8A5622;border:1px solid #DFC7A9;border-radius:9999px;padding:1px 7px;font-size:11px;font-weight:600;box-shadow:0 2px 6px rgba(30,27,24,0.08);">${wp.name}</span>`
            : ''
        }
      </div>`,
    })
  }

  if (wp.kind === 'sight') {
    const dotSize = isSelected ? 12 : 10
    const anchor = dotSize / 2
    const posStyle = getLabelPositionStyle(labelPos ?? wp.labelPos ?? 'right', 13)
    const dotStyle = isSelected
      ? `width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:#C65B3B;border:2px solid #FBF9F4;box-shadow:0 0 0 4px rgba(198,91,59,0.22),0 2px 6px rgba(30,27,24,0.28);display:block;`
      : `width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:#C65B3B;border:2px solid #FBF9F4;box-shadow:0 2px 6px rgba(30,27,24,0.25);display:block;`
    const pillStyle = isSelected
      ? 'background:#1E1B18;color:#FBF9F4;border:1px solid #1E1B18;border-radius:9999px;padding:1px 7px;font-size:11px;font-weight:600;box-shadow:0 3px 10px rgba(30,27,24,0.24);'
      : 'background:rgba(251,249,244,0.94);color:#1E1B18;border:1px solid #E5DFD3;border-radius:9999px;padding:1px 7px;font-size:11px;font-weight:500;box-shadow:0 2px 6px rgba(30,27,24,0.10);'

    return L.divIcon({
      className: '',
      iconSize: [dotSize, dotSize],
      iconAnchor: [anchor, anchor],
      html: `<div style="position:relative;width:${dotSize}px;height:${dotSize}px;cursor:pointer;">
        <span style="${dotStyle}"></span>
        ${
          showLabel
            ? `<span style="position:absolute;${posStyle}white-space:nowrap;${pillStyle}">${wp.name}</span>`
            : ''
        }
      </div>`,
    })
  }

  // City waypoint
  const posStyle = getLabelPositionStyle(wp.labelPos ?? 'right')
  const hotelTag =
    showHotelBadge && wp.hasHotel
      ? `<span style="margin-left:4px;background:#1E1B18;color:#FBF9F4;border-radius:9999px;padding:0 5px;font-size:9px;font-weight:700;line-height:15px;">宿</span>`
      : ''

  return L.divIcon({
    className: '',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    html: `<div style="position:relative;width:12px;height:12px;cursor:pointer;">
      <span style="width:12px;height:12px;border-radius:9999px;background:#C65B3B;border:2.5px solid #FBF9F4;box-shadow:0 2px 6px rgba(30,27,24,0.28);display:block;"></span>
      ${
        showLabel
          ? `<span style="position:absolute;${posStyle}display:inline-flex;align-items:center;white-space:nowrap;background:rgba(251,249,244,0.94);color:#1E1B18;border:1px solid #E5DFD3;border-radius:9999px;padding:1px 7px;font-size:11px;font-weight:600;box-shadow:0 2px 6px rgba(30,27,24,0.08);">${wp.name}${hotelTag}</span>`
          : ''
      }
    </div>`,
  })
}

export function TripRouteMap({
  trip,
  selectedDay,
  onResetOverview,
  onMapPickDay,
  className = '',
}: TripRouteMapProps) {
  const mapData = trip.mapData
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

  const primaryWaypoints = useMemo(
    () => (mapData ? mapData.waypoints.filter((w) => w.kind !== 'sight') : []),
    [mapData]
  )

  const activeDayObj = useMemo(
    () =>
      selectedDay !== null
        ? trip.days.find((d) => d.day === selectedDay) ?? null
        : null,
    [trip.days, selectedDay]
  )

  const activeDaySights = useMemo(() => {
    if (!mapData || selectedDay === null) return []
    return mapData.waypoints.filter(
      (w) => w.kind === 'sight' && w.dayNumbers?.includes(selectedDay)
    )
  }, [mapData, selectedDay])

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

    const map = L.map(containerRef.current, {
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: true,
    })

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 18,
        minZoom: 2,
        attribution:
          'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap contributors',
      }
    ).addTo(map)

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

    const observer =
      typeof ResizeObserver !== 'undefined' && wrapperRef.current
        ? new ResizeObserver(() => {
            map.invalidateSize({ animate: false })
          })
        : null
    if (observer && wrapperRef.current) {
      observer.observe(wrapperRef.current)
    }

    return () => {
      observer?.disconnect()
      map.remove()
      mapRef.current = null
      routeLayerRef.current = null
      markerLayerRef.current = null
      sightLayerRef.current = null
    }
  }, [trip.id, mapData])

  // Draw route segments & glide camera when selectedDay changes
  useEffect(() => {
    const map = mapRef.current
    const routeLayer = routeLayerRef.current
    if (!map || !routeLayer || !mapData) return

    routeLayer.clearLayers()

    if (!isCityWalkDay) {
      mapData.segments.forEach((seg: MapSegment) => {
        const isHighlighted = selectedDay === null || seg.day === selectedDay
        const curveSign = seg.mode === 'train' ? -1.4 : 1
        const pts = buildCurvedLatLngs(seg.from, seg.to, curveSign)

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
      const maxZoom = isCityWalkDay ? 14 : selectedDay === null ? 7 : 10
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
  }, [mapData, primaryWaypoints, selectedDay, activeDayObj, isCityWalkDay])

  // Draw city / transfer / hotel markers cleanly without label overlap
  useEffect(() => {
    const markerLayer = markerLayerRef.current
    if (!markerLayer || !mapData) return

    markerLayer.clearLayers()

    const showDetailedHotels = zoomLevel >= 11
    const validTripDaySet = new Set(trip.days.map((d) => d.day))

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
  }, [mapData, primaryWaypoints, selectedDay, zoomLevel, isCityWalkDay, trip.days])

  // Draw city sight pins with screen-space label collision avoidance
  useEffect(() => {
    const map = mapRef.current
    const sightLayer = sightLayerRef.current
    if (!map || !sightLayer || !mapData) return
    sightLayer.clearLayers()

    const visibleSights = mapData.waypoints.filter((w) => {
      if (w.kind !== 'sight') return false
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
    mapData.waypoints
      .filter((w) => w.kind === 'hotel')
      .forEach((wp) => {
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
  }, [mapData, selectedDay, zoomLevel, selectedSightId, isCityWalkDay])

  if (!mapData) return null

  const handleResetView = () => {
    onResetOverview()
    const map = mapRef.current
    if (!map) return
    const coords = primaryWaypoints.map((w) => w.coords)
    if (coords.length > 0) {
      map.flyToBounds(L.latLngBounds(coords), { padding: [44, 44], duration: 0.65 })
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
    </div>
  )
}
