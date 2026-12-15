import {
  CONTINENTS,
  COUNTRY_BY_CODE,
  SIX_CONTINENTS,
  SOVEREIGN_TOTAL,
} from '../data/countries'
import type {
  ContinentId,
  CountryInfo,
  Memory,
  RoamData,
  SixContinentId,
  Trip,
} from '../types/roam'

export interface ContinentMapStat {
  id: SixContinentId
  nameZh: string
  visited: number
  total: number
  percent: number
}

export interface ContinentStoryGroup {
  id: ContinentId
  nameZh: string
  badge: string
  countryCount: number
  memoryCount: number
  countries: CountryInfo[]
  memories: Memory[]
  coverImage?: string
}

export interface YearStoryGroup {
  year: number
  countryCount: number
  memoryCount: number
  countries: CountryInfo[]
  memories: Memory[]
  coverImage?: string
}

export interface TripStoryGroup {
  trip: Trip
  countryCount: number
  memoryCount: number
  countries: CountryInfo[]
  memories: Memory[]
  coverImage?: string
}

export interface RoamStats {
  visitedCodeSet: Set<string>
  visitedSovereignCount: number
  visitedTerritoryCount: number
  totalVisitedCount: number
  worldPercent: number
  percentileText: string
  continentMapStats: ContinentMapStat[]
  continentStories: ContinentStoryGroup[]
  yearStoriesDesc: YearStoryGroup[]
  yearStoriesAsc: YearStoryGroup[]
  tripStories: TripStoryGroup[]
  memoryCountryCount: number
  minYear: number | null
  maxYear: number | null
}

const PERCENTILE_ANCHORS: Array<[number, number]> = [
  [0, 0],
  [1, 20],
  [2, 46],
  [3, 64],
  [5, 82],
  [8, 90],
  [10, 93],
  [15, 96.2],
  [25, 98.5],
  [35, 99.4],
  [45, 99.82],
  [55, 99.96],
  [80, 99.98],
  [100, 99.99],
  [195, 99.99],
]

export function formatPercentile(sovereignCount: number): string {
  if (sovereignCount <= 0) return '0%'
  if (sovereignCount >= 100) return '99.99%'

  for (let i = 0; i < PERCENTILE_ANCHORS.length - 1; i++) {
    const [x1, y1] = PERCENTILE_ANCHORS[i]
    const [x2, y2] = PERCENTILE_ANCHORS[i + 1]
    if (sovereignCount >= x1 && sovereignCount <= x2) {
      const t = x2 === x1 ? 0 : (sovereignCount - x1) / (x2 - x1)
      const val = y1 + t * (y2 - y1)
      if (val >= 99) return `${val.toFixed(2)}%`
      if (val >= 90) return `${val.toFixed(1)}%`
      return `${Math.round(val)}%`
    }
  }
  return '99.99%'
}

export function getEffectiveVisitedSet(data: RoamData): Set<string> {
  const set = new Set<string>()
  for (const code of data.visitedCountries) {
    if (COUNTRY_BY_CODE[code]) set.add(code)
  }
  for (const memory of data.memories) {
    if (COUNTRY_BY_CODE[memory.countryCode]) set.add(memory.countryCode)
  }
  return set
}

function pickCoverFromMemories(memories: Memory[]): string | undefined {
  for (const m of memories) {
    if (m.photos && m.photos.length > 0) return m.photos[0]
  }
  return undefined
}

function sortMemoriesDesc(memories: Memory[]): Memory[] {
  return [...memories].sort((a, b) => b.date.localeCompare(a.date))
}

export function computeRoamStats(data: RoamData): RoamStats {
  const visitedCodeSet = getEffectiveVisitedSet(data)

  let visitedSovereignCount = 0
  let visitedTerritoryCount = 0
  const continentVisitedCounts: Record<SixContinentId, number> = {
    asia: 0,
    europe: 0,
    africa: 0,
    north_america: 0,
    south_america: 0,
    oceania: 0,
  }

  for (const code of visitedCodeSet) {
    const info = COUNTRY_BY_CODE[code]
    if (!info) continue
    if (info.isTerritory) {
      visitedTerritoryCount += 1
    } else {
      visitedSovereignCount += 1
      if (info.continent !== 'antarctica') {
        continentVisitedCounts[info.continent] += 1
      }
    }
  }

  const worldPercent = Math.round((visitedSovereignCount / SOVEREIGN_TOTAL) * 100)
  const totalVisitedCount = visitedSovereignCount + visitedTerritoryCount
  const percentileText = formatPercentile(visitedSovereignCount)

  const continentMapStats: ContinentMapStat[] = SIX_CONTINENTS.map((c) => {
    const visited = continentVisitedCounts[c.id]
    return {
      id: c.id,
      nameZh: c.nameZh,
      visited,
      total: c.sovereignTotal,
      percent: c.sovereignTotal > 0 ? Math.min(100, (visited / c.sovereignTotal) * 100) : 0,
    }
  })

  const sortedMemories = sortMemoriesDesc(data.memories)

  // Continent story groups (all 7 continents including Antarctica)
  const continentStories: ContinentStoryGroup[] = CONTINENTS.map((c) => {
    const memories = sortedMemories.filter(
      (m) => COUNTRY_BY_CODE[m.countryCode]?.continent === c.id
    )
    const countryCodes = Array.from(new Set(memories.map((m) => m.countryCode)))
    const countries = countryCodes
      .map((code) => COUNTRY_BY_CODE[code])
      .filter((item): item is CountryInfo => Boolean(item))

    return {
      id: c.id,
      nameZh: c.nameZh,
      badge: c.badge,
      countryCount: countries.length,
      memoryCount: memories.length,
      countries,
      memories,
      coverImage: pickCoverFromMemories(memories),
    }
  })

  // Year story groups
  const memoriesByYear = new Map<number, Memory[]>()
  for (const memory of sortedMemories) {
    const parsedYear = Number.parseInt(memory.date.slice(0, 4), 10)
    const year = Number.isFinite(parsedYear) ? parsedYear : new Date().getFullYear()
    const bucket = memoriesByYear.get(year)
    if (bucket) {
      bucket.push(memory)
    } else {
      memoriesByYear.set(year, [memory])
    }
  }

  const yearsDesc = Array.from(memoriesByYear.keys()).sort((a, b) => b - a)
  const yearStoriesDesc: YearStoryGroup[] = yearsDesc.map((year) => {
    const memories = memoriesByYear.get(year) ?? []
    const countryCodes = Array.from(new Set(memories.map((m) => m.countryCode)))
    const countries = countryCodes
      .map((code) => COUNTRY_BY_CODE[code])
      .filter((item): item is CountryInfo => Boolean(item))
    return {
      year,
      countryCount: countries.length,
      memoryCount: memories.length,
      countries,
      memories,
      coverImage: pickCoverFromMemories(memories),
    }
  })
  const yearStoriesAsc = [...yearStoriesDesc].reverse()

  // Trip story groups
  const tripStories: TripStoryGroup[] = [...data.trips]
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map((trip) => {
      const memories = sortedMemories.filter((m) => m.tripId === trip.id)
      const combinedCodes = Array.from(
        new Set([...trip.countryCodes, ...memories.map((m) => m.countryCode)])
      )
      const countries = combinedCodes
        .map((code) => COUNTRY_BY_CODE[code])
        .filter((item): item is CountryInfo => Boolean(item))
      return {
        trip,
        countryCount: countries.length,
        memoryCount: memories.length,
        countries,
        memories,
        coverImage: trip.coverImage || pickCoverFromMemories(memories),
      }
    })

  const memoryCountryCount = new Set(data.memories.map((m) => m.countryCode)).size
  const minYear = yearsDesc.length > 0 ? yearsDesc[yearsDesc.length - 1] : null
  const maxYear = yearsDesc.length > 0 ? yearsDesc[0] : null

  return {
    visitedCodeSet,
    visitedSovereignCount,
    visitedTerritoryCount,
    totalVisitedCount,
    worldPercent,
    percentileText,
    continentMapStats,
    continentStories,
    yearStoriesDesc,
    yearStoriesAsc,
    tripStories,
    memoryCountryCount,
    minYear,
    maxYear,
  }
}

export function formatCountryPreview(countries: CountryInfo[], max = 4): string {
  if (countries.length === 0) return ''
  const slice = countries.slice(0, max).map((c) => c.nameZh)
  if (countries.length <= max) {
    if (slice.length === 1) return slice[0]
    return `${slice.slice(0, -1).join('、')}和${slice[slice.length - 1]}`
  }
  return `${slice.join('、')}…`
}
