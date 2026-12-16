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

export interface SiteConfig {
  brandName: string
  tagline?: string
  extraVisitedCountries: string[]
}

export interface DayPhoto {
  src: string
  caption?: string
  location?: string
  aspect?: 'landscape' | 'portrait' | 'square'
}

export type TransportMode = 'bus' | 'train' | 'flight' | 'walk'

export interface MapWaypoint {
  id: string
  name: string
  coords: [number, number] // [latitude, longitude]
  kind: 'city' | 'hotel' | 'transfer' | 'sight'
  subtitle?: string
  dayNumbers?: number[]
  labelPos?: 'right' | 'left' | 'top' | 'bottom'
  minLabelZoom?: number
  hasHotel?: boolean
}

export interface MapSegment {
  from: [number, number]
  to: [number, number]
  mode: TransportMode
  roundTrip?: boolean
  label: string
  day: number
}

export interface TripMapData {
  waypoints: MapWaypoint[]
  segments: MapSegment[]
}

export interface TripDay {
  day: number
  date: string
  title: string
  stops?: string[]
  transport?: string
  hotel?: string
  mapFocusCoords?: Array<[number, number]>
  note: string
  photos: DayPhoto[]
}

export interface TravelTrip {
  id: string
  title: string
  seasonLabel: string
  startDate: string
  endDate: string
  daysCount: number
  countryCodes: string[]
  routeSummary: string[]
  cover: string
  heroCover?: string
  summary: string
  mapData?: TripMapData
  days: TripDay[]
}
