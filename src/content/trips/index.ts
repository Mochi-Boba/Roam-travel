import type { TravelTrip } from '../../types/travel'
import { trip2024AustriaHungary } from './2024-austria-hungary'

export const ALL_TRIPS: TravelTrip[] = [trip2024AustriaHungary].sort((a, b) =>
  b.startDate.localeCompare(a.startDate)
)
