import type { DayPhoto, MapWaypoint, TravelTrip, TripDay } from '../types/travel'

export interface SightPhotoMatch {
  day: TripDay
  photoIndex: number
  photo: DayPhoto
}

export interface TripSightPhotoIndex {
  photoBySightId: Map<string, SightPhotoMatch>
  sightByPhotoKey: Map<string, MapWaypoint>
}

const GENERIC_TOKENS = new Set([
  '老城',
  '酒店',
  '公园',
  '夜景',
  '日落',
  '全景',
  '街景',
  '广场',
  '海岸',
  '峡湾',
  '车站',
  '教堂',
  '大桥',
])

function tokenize(text: string): string[] {
  if (!text) return []
  return text
    .replace(/[·•・\-()（）,，。、《》“”'']/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2 && !GENERIC_TOKENS.has(t))
}

function scoreMatch(sight: MapWaypoint, photo: DayPhoto): number {
  if (photo.sightId && photo.sightId === sight.id) return 1000

  const sName = sight.name.toLowerCase()
  const pLoc = (photo.location?.split('·')[0] ?? '').trim().toLowerCase()
  const pText = `${photo.location ?? ''} ${photo.caption ?? ''}`.toLowerCase()

  let score = 0
  if (pLoc.length >= 2 && (sName.includes(pLoc) || pLoc.includes(sName))) {
    score += 100
  }
  if (sName.length >= 2 && pText.includes(sName)) {
    score += 60
  }

  const tokens = tokenize(`${sight.name} ${sight.subtitle ?? ''}`)
  for (const token of tokens) {
    if (pText.includes(token)) {
      score += 25
    }
  }

  return score
}

export function buildTripSightPhotoIndex(trip: TravelTrip): TripSightPhotoIndex {
  const photoBySightId = new Map<string, SightPhotoMatch>()
  const sightByPhotoKey = new Map<string, MapWaypoint>()

  const sights = trip.mapData?.waypoints.filter((w) => w.kind === 'sight') ?? []
  if (sights.length === 0) {
    return { photoBySightId, sightByPhotoKey }
  }

  const dayMap = new Map<number, TripDay>()
  for (const d of trip.days) dayMap.set(d.day, d)

  // Sight -> best matching photo within overlapping days
  for (const sight of sights) {
    const dayNumbers = sight.dayNumbers ?? []
    let bestScore = 0
    let bestMatch: SightPhotoMatch | null = null

    for (const dayNum of dayNumbers) {
      const day = dayMap.get(dayNum)
      if (!day) continue
      for (let i = 0; i < day.photos.length; i++) {
        const photo = day.photos[i]
        const score = scoreMatch(sight, photo)
        if (score > bestScore) {
          bestScore = score
          bestMatch = { day, photoIndex: i, photo }
        }
      }
    }

    if (bestMatch) {
      photoBySightId.set(sight.id, bestMatch)
    }
  }

  // Photo -> best matching sight on the same day
  for (const day of trip.days) {
    const daySights = sights.filter((s) => s.dayNumbers?.includes(day.day))
    if (daySights.length === 0) continue

    for (let i = 0; i < day.photos.length; i++) {
      const photo = day.photos[i]
      let bestScore = 0
      let bestSight: MapWaypoint | null = null

      for (const sight of daySights) {
        const score = scoreMatch(sight, photo)
        if (score > bestScore) {
          bestScore = score
          bestSight = sight
        }
      }

      if (bestSight) {
        sightByPhotoKey.set(`${day.day}:${i}`, bestSight)
      }
    }
  }

  return { photoBySightId, sightByPhotoKey }
}
