import type { TravelTrip } from '../../types/travel'
import { trip2024AustriaHungary } from './2024-austria-hungary'
import { trip2025EgyptUae } from './2025-egypt-uae'

export const ALL_TRIPS: TravelTrip[] = [
  trip2025EgyptUae,
  trip2024AustriaHungary,
].sort((a, b) => b.startDate.localeCompare(a.startDate))
