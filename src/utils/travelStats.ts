import { CONTINENT_BY_ID, COUNTRY_BY_CODE, SOVEREIGN_TOTAL } from '../data/countries'
import type { ContinentId, DayPhoto, SiteConfig, TravelTrip, TripMeta } from '../types/travel'

export interface ContinentBarStat {
  id: ContinentId
  nameZh: string
  nameEn: string
  visited: number
  total: number
  percent: number
}

export interface MomentPhotoItem {
  id: string
  src: string
  aspect?: DayPhoto['aspect']
  caption: string
  location: string
  date: string
  dayNumber: number
  tripId: string
  tripTitle: string
}

export interface TravelStats {
  visitedCodeSet: Set<string>
  visitedSovereignCount: number
  sovereignTotal: number
  totalTripsCount: number
  totalDaysCount: number
  continentBars: ContinentBarStat[]
  tripsByCountry: Map<string, TripMeta[]>
  years: string[]
}

export function computeTravelStats(
  config: SiteConfig,
  trips: TripMeta[]
): TravelStats {
  const visitedCodeSet = new Set<string>()
  for (const code of config.extraVisitedCountries) {
    if (COUNTRY_BY_CODE[code]) visitedCodeSet.add(code)
  }
  for (const trip of trips) {
    for (const code of trip.countryCodes) {
      if (COUNTRY_BY_CODE[code]) visitedCodeSet.add(code)
    }
  }

  let visitedSovereignCount = 0
  const continentCounts: Record<ContinentId, number> = {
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
    visitedSovereignCount += 1
    continentCounts[info.continent] += 1
  }

  const continentOrder: ContinentId[] = [
    'asia',
    'europe',
    'north_america',
    'south_america',
    'africa',
    'oceania',
  ]

  const continentBars: ContinentBarStat[] = continentOrder.map((id) => {
    const meta = CONTINENT_BY_ID[id]
    const visited = continentCounts[id]
    return {
      id,
      nameZh: meta.nameZh,
      nameEn: meta.nameEn,
      visited,
      total: meta.sovereignTotal,
      percent: meta.sovereignTotal > 0 ? (visited / meta.sovereignTotal) * 100 : 0,
    }
  })

  const tripsByCountry = new Map<string, TripMeta[]>()
  for (const trip of trips) {
    for (const code of trip.countryCodes) {
      const list = tripsByCountry.get(code)
      if (list) {
        list.push(trip)
      } else {
        tripsByCountry.set(code, [trip])
      }
    }
  }

  const yearSet = new Set<string>()
  let totalDaysCount = 0

  for (const trip of trips) {
    totalDaysCount += trip.daysCount
    yearSet.add(trip.startDate.slice(0, 4))
  }

  const years = Array.from(yearSet).sort((a, b) => b.localeCompare(a))

  return {
    visitedCodeSet,
    visitedSovereignCount,
    sovereignTotal: SOVEREIGN_TOTAL,
    totalTripsCount: trips.length,
    totalDaysCount,
    continentBars,
    tripsByCountry,
    years,
  }
}

export function collectMomentPhotos(trips: TravelTrip[]): MomentPhotoItem[] {
  const allPhotos: MomentPhotoItem[] = []
  for (const trip of trips) {
    for (const day of trip.days) {
      day.photos.forEach((photo, idx) => {
        allPhotos.push({
          id: `${trip.id}-d${day.day}-p${idx}`,
          src: photo.src,
          aspect: photo.aspect,
          caption: photo.caption || day.title,
          location:
            photo.location ||
            day.stops?.[0] ||
            trip.countryCodes.map((c) => COUNTRY_BY_CODE[c]?.nameZh ?? c).join(' · '),
          date: day.date,
          dayNumber: day.day,
          tripId: trip.id,
          tripTitle: trip.title,
        })
      })
    }
  }
  return allPhotos
}
