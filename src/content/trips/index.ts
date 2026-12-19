import type { TravelTrip } from '../../types/travel'
import { TRIP_METAS, TRIP_META_BY_ID } from './manifest'

export { TRIP_METAS, TRIP_META_BY_ID }

const TRIP_LOADERS: Record<string, () => Promise<TravelTrip>> = {
  '2026-norway-iceland': () =>
    import('./2026-norway-iceland').then((m) => m.trip2026NorwayIceland),
  '2026-france-greece': () =>
    import('./2026-france-greece').then((m) => m.trip2026FranceGreece),
  '2025-malaysia': () =>
    import('./2025-malaysia').then((m) => m.trip2025Malaysia),
  '2025-korea': () => import('./2025-korea').then((m) => m.trip2025Korea),
  '2025-egypt-uae': () =>
    import('./2025-egypt-uae').then((m) => m.trip2025EgyptUae),
  '2024-austria-hungary': () =>
    import('./2024-austria-hungary').then((m) => m.trip2024AustriaHungary),
  '2024-hk-macao': () =>
    import('./2024-hk-macao').then((m) => m.trip2024HkMacao),
  '2024-japan': () => import('./2024-japan').then((m) => m.trip2024Japan),
}

const tripCache = new Map<string, TravelTrip>()
const pendingTripLoads = new Map<string, Promise<TravelTrip | null>>()

export function getCachedTripById(id: string): TravelTrip | null {
  return tripCache.get(id) ?? null
}

export function loadTripById(id: string): Promise<TravelTrip | null> {
  const cached = tripCache.get(id)
  if (cached) return Promise.resolve(cached)

  const loader = TRIP_LOADERS[id]
  if (!loader) return Promise.resolve(null)

  const pending = pendingTripLoads.get(id)
  if (pending) return pending

  const promise = loader()
    .then((trip) => {
      tripCache.set(id, trip)
      pendingTripLoads.delete(id)
      return trip
    })
    .catch(() => {
      pendingTripLoads.delete(id)
      return null
    })

  pendingTripLoads.set(id, promise)
  return promise
}

export function prefetchTripById(id: string): void {
  if (!tripCache.has(id)) {
    void loadTripById(id)
  }
}

export function getCachedAllTrips(): TravelTrip[] | null {
  const trips: TravelTrip[] = []
  for (const meta of TRIP_METAS) {
    const cached = tripCache.get(meta.id)
    if (!cached) return null
    trips.push(cached)
  }
  return trips
}

export async function loadAllTrips(): Promise<TravelTrip[]> {
  const cachedAll = getCachedAllTrips()
  if (cachedAll) return cachedAll

  const results = await Promise.all(
    TRIP_METAS.map((meta) => loadTripById(meta.id))
  )
  return results.filter((trip): trip is TravelTrip => trip !== null)
}
