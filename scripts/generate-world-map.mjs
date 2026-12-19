import fs from 'node:fs'
import path from 'node:path'
import { geoGraticule, geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'

const SVG_WIDTH = 900
const SVG_HEIGHT = 440

const NUMERIC_ID_TO_SOVEREIGN = {
  '158': 'CN', // Taiwan -> China
  '304': 'DK', // Greenland -> Denmark
  '630': 'US', // Puerto Rico -> United States
  '540': 'FR', // New Caledonia -> France
  '260': 'FR', // French Southern and Antarctic Lands -> France
}

const NAME_ALIAS_TO_CODE = {
  'united states of america': 'US',
  'dem. rep. congo': 'CD',
  congo: 'CG',
  'central african rep.': 'CF',
  'dominican rep.': 'DO',
  'eq. guinea': 'GQ',
  eswatini: 'SZ',
  'solomon is.': 'SB',
  'bosnia and herz.': 'BA',
  macedonia: 'MK',
  's. sudan': 'SS',
  kosovo: 'RS',
  'n. cyprus': 'CY',
  somaliland: 'SO',
  taiwan: 'CN',
  greenland: 'DK',
  'puerto rico': 'US',
  'new caledonia': 'FR',
  'fr. s. antarctic lands': 'FR',
}

const CONTINENT_BBOXES = {
  europe: [[-25, 71], [42, 34]],
  asia: [[25, 58], [150, -10]],
  africa: [[-20, 38], [54, -36]],
  north_america: [[-168, 72], [-52, 7]],
  south_america: [[-84, 14], [-32, -57]],
  oceania: [[110, 0], [180, -48]],
}

function round1(n) {
  return Math.round(n * 10) / 10
}

function round3(n) {
  return Math.round(n * 1000) / 1000
}

function clampTransform(next) {
  const k = Math.min(6, Math.max(1, next.k))
  if (k <= 1.001) return { k: 1, tx: 0, ty: 0 }
  const minTx = SVG_WIDTH - SVG_WIDTH * k
  const minTy = SVG_HEIGHT - SVG_HEIGHT * k
  return {
    k: round3(k),
    tx: round3(Math.min(0, Math.max(minTx, next.tx))),
    ty: round3(Math.min(0, Math.max(minTy, next.ty))),
  }
}

/**
 * Convert absolute SVG path (M/L/Z) emitted by d3-geo into compact native
 * relative SVG path syntax (M x,y l dx,dy ... z) while keeping 0.1px accuracy.
 */
function toRelativePath(d) {
  if (!d) return ''
  const parts = d.match(/[MLZ][^MLZ]*/g)
  if (!parts) return ''

  let out = ''
  let cx = 0
  let cy = 0
  let startX = 0
  let startY = 0
  let inLine = false

  for (const part of parts) {
    const cmd = part[0]
    if (cmd === 'Z') {
      out += 'z'
      cx = startX
      cy = startY
      inLine = false
      continue
    }

    const nums = part.slice(1).split(',').map(Number)
    const x = round1(nums[0])
    const y = round1(nums[1])

    if (cmd === 'M') {
      out += `M${x},${y}`
      cx = x
      cy = y
      startX = x
      startY = y
      inLine = false
    } else {
      const dx = round1(x - cx)
      const dy = round1(y - cy)
      if (dx === 0 && dy === 0) continue
      out += inLine ? ` ${dx},${dy}` : `l${dx},${dy}`
      cx = x
      cy = y
      inLine = true
    }
  }

  return out
}

// 1. Parse all 195 country records from src/data/countries.ts
const countriesSrc = fs.readFileSync(path.resolve('src/data/countries.ts'), 'utf8')
const countryRe =
  /\{\s*code:\s*'([^']+)',\s*numericId:\s*'([^']+)',\s*nameZh:\s*'([^']+)',\s*nameEn:\s*(?:'([^']+)'|"([^"]+)"),\s*continent:\s*'([^']+)',\s*coords:\s*\[([-\d.]+),\s*([-\d.]+)\]\s*\}/g

const countries = []
for (const m of countriesSrc.matchAll(countryRe)) {
  countries.push({
    code: m[1],
    numericId: m[2],
    nameZh: m[3],
    nameEn: m[4] ?? m[5],
    continent: m[6],
    coords: [Number(m[7]), Number(m[8])],
  })
}

if (countries.length !== 195) {
  throw new Error(`Expected 195 countries from src/data/countries.ts, got ${countries.length}`)
}

const byCode = Object.fromEntries(countries.map((c) => [c.code, c]))
const byNumeric = Object.fromEntries(countries.map((c) => [c.numericId, c]))
const byEn = Object.fromEntries(countries.map((c) => [c.nameEn.toLowerCase(), c]))

// 2. Decode world-atlas countries-110m.json and project
const topology = JSON.parse(
  fs.readFileSync(path.resolve('node_modules/world-atlas/countries-110m.json'), 'utf8')
)
const fc = feature(topology, topology.objects.countries)
const filteredFeatures = fc.features.filter((feat) => {
  const rawId = feat.id != null ? String(feat.id).padStart(3, '0') : ''
  const rawName = (feat.properties?.name ?? '').toLowerCase()
  return rawId !== '010' && rawName !== 'antarctica'
})

const proj = geoNaturalEarth1().fitExtent(
  [
    [10, 12],
    [SVG_WIDTH - 10, SVG_HEIGHT - 12],
  ],
  { type: 'FeatureCollection', features: filteredFeatures }
)
const gen = geoPath(proj).digits(1)

const matchedCodes = new Set()
const mapPaths = filteredFeatures.map((feat, idx) => {
  const rawId = feat.id != null ? String(feat.id).padStart(3, '0') : ''
  const rawName = (feat.properties?.name ?? '').trim()
  const normalizedName = rawName.toLowerCase()

  let country = null
  if (rawId && NUMERIC_ID_TO_SOVEREIGN[rawId]) {
    country = byCode[NUMERIC_ID_TO_SOVEREIGN[rawId]] ?? null
  } else if (rawId && byNumeric[rawId]) {
    country = byNumeric[rawId]
  } else if (normalizedName && NAME_ALIAS_TO_CODE[normalizedName]) {
    country = byCode[NAME_ALIAS_TO_CODE[normalizedName]] ?? null
  } else if (normalizedName && byEn[normalizedName]) {
    country = byEn[normalizedName]
  }

  if (country) matchedCodes.add(country.code)

  return {
    key: `${country?.code ?? rawName ?? 'region'}-${idx}`,
    code: country?.code ?? null,
    d: toRelativePath(gen(feat) ?? ''),
  }
})

// 3. Precompute graticule lines for the illustrated atlas
const graticulePath = toRelativePath(
  gen(geoGraticule().step([30, 30])()) ?? ''
)

// 4. Microstates not present as polygons
const microDots = countries
  .filter((c) => !matchedCodes.has(c.code))
  .map((c) => {
    const pt = proj(c.coords)
    return pt ? { code: c.code, cx: round1(pt[0]), cy: round1(pt[1]) } : null
  })
  .filter(Boolean)

// 5. Precompute continent zoom transforms
const continentTransforms = {}
for (const [id, [[lonMin, latMax], [lonMax, latMin]]] of Object.entries(CONTINENT_BBOXES)) {
  const samples = [
    [lonMin, latMax],
    [lonMax, latMax],
    [lonMin, latMin],
    [lonMax, latMin],
    [(lonMin + lonMax) / 2, latMax],
    [(lonMin + lonMax) / 2, latMin],
    [lonMin, (latMax + latMin) / 2],
    [lonMax, (latMax + latMin) / 2],
  ]
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const pt of samples) {
    const p = proj(pt)
    if (!p) continue
    if (p[0] < minX) minX = p[0]
    if (p[0] > maxX) maxX = p[0]
    if (p[1] < minY) minY = p[1]
    if (p[1] > maxY) maxY = p[1]
  }
  const bw = Math.max(40, maxX - minX)
  const bh = Math.max(40, maxY - minY)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  const rawK = Math.min(SVG_WIDTH / (bw * 1.12), SVG_HEIGHT / (bh * 1.12))
  const k = Math.min(5.2, Math.max(1, rawK))
  continentTransforms[id] = clampTransform({
    k,
    tx: SVG_WIDTH / 2 - cx * k,
    ty: SVG_HEIGHT / 2 - cy * k,
  })
}

const outContent = `// Auto-generated by scripts/generate-world-map.mjs — do not edit by hand.
import type { ContinentId } from '../types/travel'

export interface PrebakedMapPath {
  key: string
  code: string | null
  d: string
}

export interface PrebakedMicroDot {
  code: string
  cx: number
  cy: number
}

export interface MapTransform {
  k: number
  tx: number
  ty: number
}

export const PREBAKED_GRATICULE_PATH: string = ${JSON.stringify(graticulePath)}

export const PREBAKED_CONTINENT_TRANSFORMS: Record<ContinentId, MapTransform> = ${JSON.stringify(continentTransforms, null, 2)}

export const PREBAKED_MICRO_DOTS: ReadonlyArray<PrebakedMicroDot> = ${JSON.stringify(microDots)}

export const PREBAKED_MAP_PATHS: ReadonlyArray<PrebakedMapPath> = ${JSON.stringify(mapPaths)}
`

const outFile = path.resolve('src/data/worldMapPrebaked.ts')
fs.writeFileSync(outFile, outContent, 'utf8')
console.log(
  `Generated src/data/worldMapPrebaked.ts | paths: ${mapPaths.length} | matchedCodes: ${matchedCodes.size} | microDots: ${microDots.length} | size: ${(Buffer.byteLength(outContent) / 1024).toFixed(1)} KB`
)
