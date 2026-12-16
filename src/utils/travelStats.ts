import { COUNTRY_BY_CODE, SIX_CONTINENTS, SOVEREIGN_TOTAL } from '../data/countries'
import type { DayPhoto, SiteConfig, SixContinentId, TravelTrip } from '../types/travel'

export interface ContinentBarStat {
  id: SixContinentId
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
  year: string
  tripId: string
  tripTitle: string
  dayNumber: number
  countryCodes: string[]
}

export interface TravelStats {
  visitedCodeSet: Set<string>
  visitedSovereignCount: number
  visitedTerritoryCount: number
  sovereignTotal: number
  totalTripsCount: number
  totalDaysCount: number
  totalPhotosCount: number
  continentBars: ContinentBarStat[]
  tripsByCountry: Map<string, TravelTrip[]>
  years: string[]
  allPhotos: MomentPhotoItem[]
}

export function computeTravelStats(
  config: SiteConfig,
  trips: TravelTrip[]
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
  let visitedTerritoryCount = 0
  const continentCounts: Record<SixContinentId, number> = {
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
        continentCounts[info.continent] += 1
      }
    }
  }

  const continentOrder: SixContinentId[] = [
    'asia',
    'europe',
    'north_america',
    'south_america',
    'africa',
    'oceania',
  ]

  const continentBars: ContinentBarStat[] = continentOrder.map((id) => {
    const meta = SIX_CONTINENTS.find((c) => c.id === id)!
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

  const tripsByCountry = new Map<string, TravelTrip[]>()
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
  const allPhotos: MomentPhotoItem[] = []
  let totalDaysCount = 0

  for (const trip of trips) {
    totalDaysCount += trip.daysCount
    yearSet.add(trip.startDate.slice(0, 4))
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
          year: trip.startDate.slice(0, 4),
          tripId: trip.id,
          tripTitle: trip.title,
          dayNumber: day.day,
          countryCodes: trip.countryCodes,
        })
      })
    }
  }

  const years = Array.from(yearSet).sort((a, b) => b.localeCompare(a))

  return {
    visitedCodeSet,
    visitedSovereignCount,
    visitedTerritoryCount,
    sovereignTotal: SOVEREIGN_TOTAL,
    totalTripsCount: trips.length,
    totalDaysCount,
    totalPhotosCount: allPhotos.length,
    continentBars,
    tripsByCountry,
    years,
    allPhotos,
  }
}
