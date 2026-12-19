export type ContinentId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north_america'
  | 'south_america'
  | 'oceania'

export interface ContinentMeta {
  id: ContinentId
  nameZh: string
  nameEn: string
  sovereignTotal: number
}

export interface CountryInfo {
  code: string
  numericId: string
  nameZh: string
  nameEn: string
  continent: ContinentId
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
  sightId?: string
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

export interface TripMeta {
  id: string
  title: string
  seasonLabel: string
  startDate: string
  endDate: string
  daysCount: number
  countryCodes: string[]
  cover: string
  cardCover?: string
  heroCover?: string
}

export interface TravelTrip extends TripMeta {
  mapData?: TripMapData
  days: TripDay[]
}
