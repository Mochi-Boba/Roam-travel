export type ContinentId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north_america'
  | 'south_america'
  | 'oceania'
  | 'antarctica'

export type SixContinentId = Exclude<ContinentId, 'antarctica'>

export interface ContinentMeta {
  id: ContinentId
  nameZh: string
  nameEn: string
  badge: string
  sovereignTotal: number
}

export interface CountryInfo {
  code: string
  numericId: string
  nameZh: string
  nameEn: string
  continent: ContinentId
  isTerritory?: boolean
  coords: [number, number] // [longitude, latitude]
}

export interface RoamProfile {
  brand: string
  title: string
  subtitle: string
  sectionHeading: string
  readOnly?: boolean
}

export interface Trip {
  id: string
  title: string
  startDate: string // YYYY-MM-DD or YYYY-MM
  endDate?: string
  countryCodes: string[]
  coverImage?: string
  summary?: string
}

export interface Memory {
  id: string
  title: string
  countryCode: string
  city?: string
  date: string // YYYY-MM-DD
  tripId?: string
  story: string
  photos: string[]
  tags?: string[]
}

export interface RoamData {
  version: 1
  profile: RoamProfile
  visitedCountries: string[]
  trips: Trip[]
  memories: Memory[]
  isDemo?: boolean
}
