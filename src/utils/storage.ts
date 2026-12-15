import { del, get, set } from 'idb-keyval'
import type { RoamData, RoamProfile } from '../types/roam'

const STORAGE_KEY = 'roam_travel_data_v1'
const PUBLISHED_DATA_URL = './data/roam-data.json'

export const DEFAULT_PROFILE: RoamProfile = {
  brand: 'ROAM',
  title: '在路上的故事',
  subtitle: '想留住的旅程和瞬间。',
  sectionHeading: '你的回忆，我们都替你好好收着',
  readOnly: false,
}

export function createBlankData(): RoamData {
  return {
    version: 1,
    profile: { ...DEFAULT_PROFILE },
    visitedCountries: [],
    trips: [],
    memories: [],
    isDemo: false,
  }
}

function normalizeRoamData(raw: unknown): RoamData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('数据格式无效')
  }
  const obj = raw as Partial<RoamData>
  return {
    version: 1,
    profile: {
      ...DEFAULT_PROFILE,
      ...(obj.profile ?? {}),
    },
    visitedCountries: Array.isArray(obj.visitedCountries)
      ? obj.visitedCountries.filter((c): c is string => typeof c === 'string')
      : [],
    trips: Array.isArray(obj.trips) ? obj.trips : [],
    memories: Array.isArray(obj.memories) ? obj.memories : [],
    isDemo: Boolean(obj.isDemo),
  }
}

export async function fetchPublishedData(): Promise<RoamData> {
  const res = await fetch(PUBLISHED_DATA_URL, { cache: 'no-cache' })
  if (!res.ok) {
    return createBlankData()
  }
  const json = await res.json()
  return normalizeRoamData(json)
}

export async function loadInitialData(): Promise<RoamData> {
  try {
    const local = await get<RoamData>(STORAGE_KEY)
    if (local && typeof local === 'object') {
      return normalizeRoamData(local)
    }
  } catch {
    // Fallback to published JSON if IndexedDB is unavailable
  }

  try {
    return await fetchPublishedData()
  } catch {
    return createBlankData()
  }
}

export async function saveLocalData(data: RoamData): Promise<void> {
  try {
    await set(STORAGE_KEY, data)
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function resetToPublishedData(): Promise<RoamData> {
  try {
    await del(STORAGE_KEY)
  } catch {
    // ignore
  }
  try {
    return await fetchPublishedData()
  } catch {
    return createBlankData()
  }
}

export function exportBackupJson(data: RoamData, forPublish = false): void {
  const payload: RoamData = {
    ...data,
    isDemo: false,
    profile: {
      ...data.profile,
      readOnly: forPublish ? true : data.profile.readOnly,
    },
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'roam-data.json'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function importBackupJson(file: File): Promise<RoamData> {
  const text = await file.text()
  const parsed = JSON.parse(text)
  const normalized = normalizeRoamData(parsed)
  return {
    ...normalized,
    isDemo: false,
  }
}

export function isEditAllowed(profile: RoamProfile): boolean {
  if (!profile.readOnly) return true
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  return params.get('edit') === '1'
}
