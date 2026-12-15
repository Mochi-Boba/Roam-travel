import { geoNaturalEarth1, geoPath } from 'd3-geo'
import type { GeoPermissibleObjects } from 'd3-geo'
import { MICROSTATE_COUNTRIES, WORLD_FEATURES } from '../data/worldMap'
import type { RoamData } from '../types/roam'
import { computeRoamStats } from './stats'

export interface PosterOptions {
  brand?: string
  dateLabel?: string
  showPercentile?: boolean
  width?: number
  height?: number
}

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'

export function getDefaultPosterDateLabel(): string {
  const now = new Date()
  return `${now.getFullYear()}年${now.getMonth() + 1}月`
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  data: RoamData,
  options: PosterOptions = {}
): void {
  const width = options.width ?? 1600
  const height = options.height ?? 900
  const scale = width / 1600

  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const stats = computeRoamStats(data)
  const brand = (options.brand ?? data.profile.brand ?? 'ROAM').trim() || 'ROAM'
  const dateLabel = (options.dateLabel ?? getDefaultPosterDateLabel()).trim()
  const showPercentile = options.showPercentile ?? true

  ctx.save()
  ctx.scale(scale, scale)

  // Background
  ctx.fillStyle = '#0d1519'
  ctx.fillRect(0, 0, 1600, 900)

  // Subtle ambient glow behind map
  const glow = ctx.createRadialGradient(1120, 420, 60, 1120, 420, 520)
  glow.addColorStop(0, 'rgba(255, 90, 54, 0.06)')
  glow.addColorStop(1, 'rgba(13, 21, 25, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(620, 0, 980, 900)

  const leftX = 96

  // Title "我的世界"
  ctx.fillStyle = '#ff5a36'
  ctx.font = `600 26px ${FONT_STACK}`
  ctx.textBaseline = 'top'
  ctx.fillText('我的世界', leftX, 82)

  // Big Hero Count: "55 / 195"
  const countStr = String(stats.visitedSovereignCount)
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 132px ${FONT_STACK}`
  ctx.fillText(countStr, leftX, 126)
  const countWidth = ctx.measureText(countStr).width

  ctx.fillStyle = '#8b9ba5'
  ctx.font = `400 50px ${FONT_STACK}`
  ctx.fillText(' / 195', leftX + countWidth + 6, 194)

  // Subtitle: "个国家 · 世界的 28%"
  ctx.fillStyle = '#e2e8f0'
  ctx.font = `700 32px ${FONT_STACK}`
  ctx.fillText(`个国家 · 世界的 ${stats.worldPercent}%`, leftX, 276)

  let nextY = 326
  if (stats.visitedTerritoryCount > 0) {
    ctx.fillStyle = '#8b9ba5'
    ctx.font = `500 22px ${FONT_STACK}`
    ctx.fillText(`另有 ${stats.visitedTerritoryCount} 个地区`, leftX, nextY)
    nextY += 38
  }

  if (showPercentile) {
    ctx.fillStyle = '#ff5a36'
    ctx.font = `600 24px ${FONT_STACK}`
    ctx.fillText(
      `去过的国家比地球上约 ${stats.percentileText} 的人更多`,
      leftX,
      nextY + 2
    )
    nextY += 46
  } else {
    nextY += 16
  }

  // Main global progress bar
  const barWidth = 540
  const barHeight = 16
  ctx.fillStyle = '#202d34'
  drawRoundedRect(ctx, leftX, nextY, barWidth, barHeight, 8)
  ctx.fill()

  const mainFillWidth =
    stats.visitedSovereignCount > 0
      ? Math.max(16, (stats.visitedSovereignCount / 195) * barWidth)
      : 0
  if (mainFillWidth > 0) {
    ctx.fillStyle = '#ff5a36'
    drawRoundedRect(ctx, leftX, nextY, mainFillWidth, barHeight, 8)
    ctx.fill()
  }

  // 2x3 Continent progress grid
  const gridTop = nextY + 46
  const colGap = 28
  const colWidth = (barWidth - colGap) / 2
  const rowHeight = 62

  stats.continentMapStats.forEach((cont, index) => {
    const col = index % 2
    const row = Math.floor(index / 2)
    const x = leftX + col * (colWidth + colGap)
    const y = gridTop + row * rowHeight

    ctx.fillStyle = '#cbd5e1'
    ctx.font = `500 21px ${FONT_STACK}`
    ctx.textAlign = 'left'
    ctx.fillText(cont.nameZh, x, y)

    ctx.fillStyle = '#f8fafc'
    ctx.font = `600 21px ${FONT_STACK}`
    ctx.textAlign = 'right'
    ctx.fillText(`${cont.visited} / ${cont.total}`, x + colWidth, y)
    ctx.textAlign = 'left'

    const subBarY = y + 34
    ctx.fillStyle = '#202d34'
    drawRoundedRect(ctx, x, subBarY, colWidth, 7, 4)
    ctx.fill()

    if (cont.visited > 0) {
      const subFill = Math.max(8, (cont.percent / 100) * colWidth)
      ctx.fillStyle = '#ff5a36'
      drawRoundedRect(ctx, x, subBarY, subFill, 7, 4)
      ctx.fill()
    }
  })

  // Right World Map using d3-geo directly to canvas
  const mapBounds: [[number, number], [number, number]] = [
    [680, 145],
    [1535, 725],
  ]
  const fc = {
    type: 'FeatureCollection' as const,
    features: WORLD_FEATURES.map((entry) => entry.feature),
  }
  const projection = geoNaturalEarth1().fitExtent(
    mapBounds,
    fc as unknown as GeoPermissibleObjects
  )
  const pathGenerator = geoPath(projection, ctx)

  for (const entry of WORLD_FEATURES) {
    const isVisited = entry.country
      ? stats.visitedCodeSet.has(entry.country.code)
      : false

    ctx.beginPath()
    pathGenerator(entry.feature as unknown as GeoPermissibleObjects)
    ctx.fillStyle = isVisited ? '#ff5a36' : '#2a363d'
    ctx.fill()
    ctx.strokeStyle = '#0d1519'
    ctx.lineWidth = 0.75
    ctx.stroke()
  }

  // Visited microstates & island dots
  for (const country of MICROSTATE_COUNTRIES) {
    if (!stats.visitedCodeSet.has(country.code)) continue
    const projected = projection(country.coords)
    if (!projected) continue
    ctx.beginPath()
    ctx.arc(projected[0], projected[1], 4.2, 0, Math.PI * 2)
    ctx.fillStyle = '#ff5a36'
    ctx.fill()
    ctx.strokeStyle = '#0d1519'
    ctx.lineWidth = 1
    ctx.stroke()
  }

  // Bottom-left legend: "● 去过 (N)"
  const footerY = 810
  ctx.beginPath()
  ctx.arc(leftX + 10, footerY + 13, 10, 0, Math.PI * 2)
  ctx.fillStyle = '#ff5a36'
  ctx.fill()

  ctx.fillStyle = '#e2e8f0'
  ctx.font = `600 22px ${FONT_STACK}`
  ctx.fillText(`去过 (${stats.totalVisitedCount})`, leftX + 30, footerY + 2)

  // Bottom-right watermark: "ROAM · 2026年12月"
  ctx.fillStyle = '#7c8d98'
  ctx.font = `600 22px ${FONT_STACK}`
  ctx.textAlign = 'right'
  ctx.fillText(`${brand} · ${dateLabel}`, 1510, footerY + 2)
  ctx.textAlign = 'left'

  ctx.restore()
}

export function downloadPosterPng(
  data: RoamData,
  options: PosterOptions = {}
): void {
  const canvas = document.createElement('canvas')
  renderPosterToCanvas(canvas, data, options)
  const dataUrl = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = `roam-world-map-${new Date().toISOString().slice(0, 10)}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
