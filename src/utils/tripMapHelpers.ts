import L from 'leaflet'
import type { MapWaypoint } from '../types/travel'
import { getHotelMapBadgeHtml } from '../components/HotelBadge'

export type LabelPos = NonNullable<MapWaypoint['labelPos']>

export interface ScreenRect {
  left: number
  top: number
  right: number
  bottom: number
}

export function buildCurvedLatLngs(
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

export function getLabelPositionStyle(pos: LabelPos = 'right', offset = 18): string {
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

export function rectsOverlap(a: ScreenRect, b: ScreenRect): boolean {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  )
}

export function computeLabelRect(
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

export function estimatePillWidth(label: string): number {
  return Math.max(44, label.length * 11 + 18)
}

export function createWaypointIcon(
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
    const badgeHtml = getHotelMapBadgeHtml(wp.name)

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
