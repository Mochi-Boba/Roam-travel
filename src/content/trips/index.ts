import type { TravelTrip } from '../../types/travel'
import { trip2024AustriaHungary } from './2024-austria-hungary'
import { trip2024HkMacao } from './2024-hk-macao'
import { trip2024Japan } from './2024-japan'
import { trip2025EgyptUae } from './2025-egypt-uae'
import { trip2025Korea } from './2025-korea'
import { trip2025Malaysia } from './2025-malaysia'
import { trip2026FranceGreece } from './2026-france-greece'
import { trip2026NorwayIceland } from './2026-norway-iceland'

export const ALL_TRIPS: TravelTrip[] = [
  trip2026NorwayIceland,
  trip2026FranceGreece,
  trip2025Malaysia,
  trip2025Korea,
  trip2025EgyptUae,
  trip2024AustriaHungary,
  trip2024HkMacao,
  trip2024Japan,
].sort((a, b) => b.startDate.localeCompare(a.startDate))
