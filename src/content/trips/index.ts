import type { TravelTrip } from '../../types/travel'
import { trip2024Italy } from './2024-italy'
import { trip2024Japan } from './2024-japan'
import { trip2025Iceland } from './2025-iceland'

export const ALL_TRIPS: TravelTrip[] = [
  trip2025Iceland,
  trip2024Japan,
  trip2024Italy,
].sort((a, b) => b.startDate.localeCompare(a.startDate))
