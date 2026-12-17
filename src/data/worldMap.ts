import { feature } from 'topojson-client'
import type { Feature, Geometry } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import type { CountryInfo } from '../types/travel'
import {
  COUNTRIES,
  COUNTRY_BY_CODE,
  COUNTRY_BY_EN_NAME,
  COUNTRY_BY_NUMERIC_ID,
} from './countries'

export interface WorldFeatureEntry {
  feature: Feature<Geometry, { name?: string }>
  country: CountryInfo | null
  key: string
}

const NAME_ALIAS_TO_CODE: Record<string, string> = {
  'united states of america': 'US',
  'dem. rep. congo': 'CD',
  'congo': 'CG',
  'central african rep.': 'CF',
  'dominican rep.': 'DO',
  'eq. guinea': 'GQ',
  'eswatini': 'SZ',
  'w. sahara': 'EH',
  'falkland is.': 'FK',
  'solomon is.': 'SB',
  'bosnia and herz.': 'BA',
  'macedonia': 'MK',
  's. sudan': 'SS',
  'kosovo': 'RS',
  'n. cyprus': 'CY',
  'somaliland': 'SO',
  'taiwan': 'CN',
}

type WorldAtlasTopology = Parameters<typeof feature>[0] & {
  objects: {
    countries: Parameters<typeof feature>[1]
  }
}

const topology = worldAtlas as unknown as WorldAtlasTopology
const fc = feature(topology, topology.objects.countries) as unknown as {
  features: Array<Feature<Geometry, { name?: string }> & { id?: string | number }>
}

const matchedCodes = new Set<string>()

export const WORLD_FEATURES: WorldFeatureEntry[] = fc.features
  .filter((feat) => {
    const rawId = feat.id != null ? String(feat.id).padStart(3, '0') : ''
    const rawName = (feat.properties?.name ?? '').toLowerCase()
    return rawId !== '010' && rawName !== 'antarctica'
  })
  .map((feat, idx) => {
    const rawId = feat.id != null ? String(feat.id).padStart(3, '0') : ''
    const rawName = (feat.properties?.name ?? '').trim()
    const normalizedName = rawName.toLowerCase()

    let country: CountryInfo | null = null
    if (rawId === '158') {
      country = COUNTRY_BY_CODE['CN'] ?? null
    } else if (rawId && COUNTRY_BY_NUMERIC_ID[rawId]) {
      country = COUNTRY_BY_NUMERIC_ID[rawId]
    } else if (normalizedName && NAME_ALIAS_TO_CODE[normalizedName]) {
      country = COUNTRY_BY_CODE[NAME_ALIAS_TO_CODE[normalizedName]] ?? null
    } else if (normalizedName && COUNTRY_BY_EN_NAME[normalizedName]) {
      country = COUNTRY_BY_EN_NAME[normalizedName]
    }

    if (country) {
      matchedCodes.add(country.code)
    }

    return {
      feature: feat,
      country,
      key: `${country?.code ?? rawName ?? 'region'}-${idx}`,
    }
  })

/**
 * Countries and territories too small to appear as polygons in Natural Earth 110m
 * (e.g. Singapore, Maldives, Vatican, Hong Kong, French Polynesia), rendered as dot markers.
 */
export const MICROSTATE_COUNTRIES: CountryInfo[] = COUNTRIES.filter(
  (c) => c.continent !== 'antarctica' && !matchedCodes.has(c.code)
)
