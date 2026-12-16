import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { BedDouble, Bus, Compass, Maximize2, Minus, Plus, Repeat, TrainFront } from 'lucide-react'
import type { MapSegment, MapWaypoint, TravelTrip } from '../types/travel'

interface TripRouteMapProps {
  trip: TravelTrip
  selectedDay: number | null
  onSelectDay: (day: number | null) => void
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

function getLabelPositionStyle(pos: MapWaypoint['labelPos'] = 'right'): string {
  switch (pos) {
    case 'left':
      return 'right:18px;top:50%;transform:translateY(-50%);'
    case 'top':
      return 'bottom:18px;left:50%;transform:translateX(-50%);'
    case 'bottom':
      return 'top:18px;left:50%;transform:translateX(-50%);'
    case 'right':
    default:
      return 'left:18px;top:50%;transform:translateY(-50%);'
  }
}

function createWaypointIcon(
  wp: MapWaypoint,
  options: { showLabel?: boolean; showHotelBadge?: boolean; sightIndex?: number } = {}
): L.DivIcon {
  const { showLabel = true, showHotelBadge = false, sightIndex } = options

  if (wp.kind === 'hotel') {
    return L.divIcon({
      className: '',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      html: `<div style="position:relative;width:26px;height:26px;">
        <div style="width:26px;height:26px;border-radius:9999px;background:#1E1B18;color:#FBF9F4;border:2px solid #FBF9F4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(30,27,24,0.28);">宿</div>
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
      html: `<div style="position:relative;width:14px;height:14px;">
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
    const label = sightIndex != null ? String(sightIndex) : '·'
    return L.divIcon({
      className: '',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      html: `<div style="width:22px;height:22px;border-radius:9999px;background:#C65B3B;color:#FFFFFF;border:2px solid #FBF9F4;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;box-shadow:0 2px 6px rgba(30,27,24,0.25);">${label}</div>`,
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
    html: `<div style="position:relative;width:12px;height:12px;">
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
  onSelectDay,
}: TripRouteMapProps) {
  const mapData = trip.mapData
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const routeLayerRef = useRef<L.LayerGroup | null>(null)
  const markerLayerRef = useRef<L.LayerGroup | null>(null)
  const sightLayerRef = useRef<L.LayerGroup | null>(null)
  const [zoomLevel, setZoomLevel] = useState<number>(6)

  const hotels = useMemo(
    () => (mapData?.waypoints ?? []).filter((w) => w.kind === 'hotel'),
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

  // Initialize Leaflet map once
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
        minZoom: 4,
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap contributors',
      }
    ).addTo(map)

    const routeLayer = L.layerGroup().addTo(map)
    const markerLayer = L.layerGroup().addTo(map)
    const sightLayer = L.layerGroup().addTo(map)

    mapRef.current = map
    routeLayerRef.current = routeLayer
    markerLayerRef.current = markerLayer
    sightLayerRef.current = sightLayer

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom())
    })

    const overviewCoords = mapData.waypoints
      .filter((w) => w.kind !== 'sight')
      .map((w) => w.coords)
    if (overviewCoords.length > 0) {
      map.fitBounds(L.latLngBounds(overviewCoords), { padding: [44, 44] })
    }

    return () => {
      map.remove()
      mapRef.current = null
      routeLayerRef.current = null
      markerLayerRef.current = null
      sightLayerRef.current = null
    }
  }, [trip.id, mapData])

  // Draw route segments & fly camera when selectedDay changes
  useEffect(() => {
    const map = mapRef.current
    const routeLayer = routeLayerRef.current
    if (!map || !routeLayer || !mapData) return

    routeLayer.clearLayers()

    // Draw segments
    mapData.segments.forEach((seg: MapSegment) => {
      const isHighlighted = selectedDay === null || seg.day === selectedDay
      const isTrain = seg.mode === 'train'
      const isRoundTrip = Boolean(seg.roundTrip)

      // Offset train curve slightly upward so Salzburg<->Vienna stays legible next to Vienna->Budapest
      const curveSign = isTrain ? -1.4 : 1
      const pts = buildCurvedLatLngs(seg.from, seg.to, curveSign)

      const color = isTrain ? '#2B5B7D' : isRoundTrip ? '#B87A3D' : '#C65B3B'
      const dashArray = isTrain ? '9 6' : isRoundTrip ? '5 6' : undefined

      const polyline = L.polyline(pts, {
        color,
        weight: isHighlighted ? (isTrain ? 3.5 : 3) : 2,
        opacity: isHighlighted ? 0.92 : 0.2,
        dashArray,
        lineCap: 'round',
      })

      polyline.bindTooltip(
        `<div style="font-weight:600;">Day ${String(seg.day).padStart(2, '0')} · ${seg.label}</div>`,
        { sticky: true, className: 'roam-leaflet-tooltip' }
      )
      polyline.addTo(routeLayer)
    })

    // Fit map bounds smoothly for selectedDay or overview
    const primaryWaypoints = mapData.waypoints.filter((w) => w.kind !== 'sight')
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
      const hasSightsOnly =
        selectedDay !== null &&
        activeDaySights.length > 0 &&
        mapData.segments.filter((s) => s.day === selectedDay).length === 0
      map.flyToBounds(bounds, {
        padding: [48, 48],
        maxZoom: hasSightsOnly ? 14 : selectedDay === null ? 7 : 10,
        duration: 0.65,
      })
    }
  }, [mapData, selectedDay, activeDayObj, activeDaySights.length])

  // Draw city / transfer / hotel markers cleanly without label overlap
  useEffect(() => {
    const markerLayer = markerLayerRef.current
    if (!markerLayer || !mapData) return

    markerLayer.clearLayers()

    const showDetailedHotels = zoomLevel >= 11
    const isCityWalkDay =
      selectedDay !== null &&
      activeDaySights.length > 0 &&
      mapData.segments.filter((s) => s.day === selectedDay).length === 0

    const primaryWaypoints = mapData.waypoints.filter((w) => w.kind !== 'sight')
    primaryWaypoints.forEach((wp) => {
      const isSelectedDayWp =
        selectedDay !== null && (wp.dayNumbers?.includes(selectedDay) ?? false)

      // Hide street-level hotel markers at overview zoom; city pills show a subtle "宿" tag instead
      if (wp.kind === 'hotel' && !showDetailedHotels && !(isCityWalkDay && isSelectedDayWp)) {
        return
      }
      // Hide city pin itself when zoomed into street-level city sights so hotel & sights stand out cleanly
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
        opacity: isActive ? 1 : 0.32,
        zIndexOffset: wp.kind === 'hotel' ? 300 : wp.kind === 'transfer' ? 200 : 100,
      })

      const dayInfo =
        wp.dayNumbers && wp.dayNumbers.length > 0
          ? `Day ${wp.dayNumbers.map((d) => String(d).padStart(2, '0')).join(' / ')}`
          : ''
      marker.bindTooltip(
        `<div>
          <div style="font-weight:700;color:#1E1B18;">${wp.name}</div>
          ${wp.subtitle ? `<div style="color:#6E665C;font-size:11px;margin-top:2px;">${wp.subtitle}</div>` : ''}
          ${dayInfo ? `<div style="color:#C65B3B;font-size:10px;margin-top:2px;font-weight:600;">${dayInfo}</div>` : ''}
        </div>`,
        { direction: 'top', offset: [0, -8], className: 'roam-leaflet-tooltip' }
      )
      marker.addTo(markerLayer)
    })
  }, [mapData, selectedDay, zoomLevel, activeDaySights.length])

  // Show city sight pins when a specific day with sights is selected OR zoomed in >= 12
  useEffect(() => {
    const sightLayer = sightLayerRef.current
    if (!sightLayer || !mapData) return
    sightLayer.clearLayers()

    const sightWaypoints = mapData.waypoints.filter((w) => {
      if (w.kind !== 'sight') return false
      if (selectedDay !== null) {
        return w.dayNumbers?.includes(selectedDay) ?? false
      }
      return zoomLevel >= 12
    })

    sightWaypoints.forEach((wp, idx) => {
      const marker = L.marker(wp.coords, {
        icon: createWaypointIcon(wp, {
          sightIndex: selectedDay !== null ? idx + 1 : undefined,
        }),
        zIndexOffset: 400,
      })
      marker.bindTooltip(
        `<div>
          <div style="font-weight:700;color:#1E1B18;">${wp.name}</div>
          ${wp.subtitle ? `<div style="color:#6E665C;font-size:11px;margin-top:2px;">${wp.subtitle}</div>` : ''}
        </div>`,
        { direction: 'top', offset: [0, -8], className: 'roam-leaflet-tooltip' }
      )
      marker.addTo(sightLayer)
    })
  }, [mapData, selectedDay, zoomLevel])

  if (!mapData) return null

  const handleResetView = () => {
    onSelectDay(null)
    const map = mapRef.current
    if (!map) return
    const coords = mapData.waypoints
      .filter((w) => w.kind !== 'sight')
      .map((w) => w.coords)
    if (coords.length > 0) {
      map.flyToBounds(L.latLngBounds(coords), { padding: [44, 44], duration: 0.65 })
    }
  }

  return (
    <section
      id="trip-route-map"
      className="card-editorial scroll-mt-24 overflow-hidden rounded-2xl"
    >
      {/* Top Bar: Title + Day Filter Pills */}
      <div className="border-b border-[#EAE3D7] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#C65B3B]" />
            <h2 className="font-serif-editorial text-lg font-bold text-[#1E1B18]">
              行程互动地图与交通住宿指示
            </h2>
          </div>
          <span className="text-[11px] text-[#8E8579]">
            滚轮或点击按钮可缩放拖动 · 放大城市可查看老城景点坐标
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectDay(null)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedDay === null
                ? 'bg-[#1E1B18] text-[#F6F3EC]'
                : 'border border-[#E5DFD3] bg-[#F6F3EC] text-[#6E665C] hover:text-[#1E1B18]'
            }`}
          >
            全景路线
          </button>
          {trip.days.map((d) => {
            const isSelected = selectedDay === d.day
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => onSelectDay(isSelected ? null : d.day)}
                className={`tabular-nums rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? 'bg-[#C65B3B] text-white'
                    : 'border border-[#E5DFD3] bg-[#F6F3EC] text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                Day {String(d.day).padStart(2, '0')}
              </button>
            )
          })}
        </div>
      </div>

      {/* Interactive Zoomable Map Canvas */}
      <div className="relative h-[380px] w-full sm:h-[440px]">
        <div ref={containerRef} className="roam-leaflet-map h-full w-full z-0" />

        {/* Custom Warm Paper Zoom & Reset Controls */}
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

      {/* Bottom Indicator Strip */}
      <div className="border-t border-[#EAE3D7] bg-[#F6F3EC]/65 px-5 py-3.5 text-xs sm:px-6">
        {activeDayObj ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[#3A3530]">
              <span className="font-semibold text-[#C65B3B]">
                Day {String(activeDayObj.day).padStart(2, '0')} · {activeDayObj.date}
              </span>
              {activeDayObj.transport && (
                <span className="inline-flex items-center gap-1.5">
                  {activeDayObj.transport.includes('火车') ? (
                    <TrainFront className="h-3.5 w-3.5 text-[#2B5B7D]" />
                  ) : (
                    <Bus className="h-3.5 w-3.5 text-[#C65B3B]" />
                  )}
                  <span>{activeDayObj.transport}</span>
                </span>
              )}
              {activeDayObj.hotel && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-[#1E1B18]" />
                  <span>住宿：{activeDayObj.hotel}</span>
                </span>
              )}
            </div>
            {activeDaySights.length > 0 && (
              <span className="tabular-nums text-[11px] text-[#6E665C]">
                已标出当天 {activeDaySights.length} 个主要打卡点（悬停圆点查看名称）
              </span>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[#5B534A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5 rounded-full bg-[#C65B3B]" />
                <span>大巴直达</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#B87A3D]" />
                <Repeat className="h-3 w-3 text-[#B87A3D]" />
                <span>当日往返（含巴德伊舍中转）</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#2B5B7D]" />
                <TrainFront className="h-3 w-3 text-[#2B5B7D]" />
                <span>火车（萨尔茨堡 → 维也纳）</span>
              </span>
            </div>

            {hotels.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E665C]">
                <BedDouble className="h-3.5 w-3.5 text-[#1E1B18]" />
                <span>住宿：</span>
                <span>{hotels.map((h) => h.name).join(' · ')}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
