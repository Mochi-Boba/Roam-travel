import { useCallback, useEffect, useMemo, useState } from 'react'
import { CollectionDrawer, type DrawerSelection } from './components/CollectionDrawer'
import { CountryPickerModal } from './components/CountryPickerModal'
import { HeroStatsPanel } from './components/HeroStatsPanel'
import { MemoryModal } from './components/MemoryModal'
import { PublishGuideModal } from './components/PublishGuideModal'
import { SharePosterModal } from './components/SharePosterModal'
import { StoriesSection } from './components/StoriesSection'
import { TripModal } from './components/TripModal'
import { COUNTRY_BY_CODE } from './data/countries'
import type { CountryInfo, Memory, RoamData, Trip } from './types/roam'
import { computeRoamStats } from './utils/stats'
import {
  createBlankData,
  exportBackupJson,
  importBackupJson,
  isEditAllowed,
  loadInitialData,
  resetToPublishedData,
  saveLocalData,
} from './utils/storage'

export function App() {
  const [data, setData] = useState<RoamData | null>(null)
  const [paintMode, setPaintMode] = useState(false)
  const [drawerSelection, setDrawerSelection] = useState<DrawerSelection | null>(null)

  const [memoryModalState, setMemoryModalState] = useState<{
    isOpen: boolean
    mode: 'view' | 'edit'
    memory: Memory | null
    presetCountryCode?: string
    presetTripId?: string
  }>({
    isOpen: false,
    mode: 'view',
    memory: null,
  })

  const [tripModalState, setTripModalState] = useState<{
    isOpen: boolean
    trip: Trip | null
  }>({
    isOpen: false,
    trip: null,
  })

  const [countryPickerOpen, setCountryPickerOpen] = useState(false)
  const [sharePosterOpen, setSharePosterOpen] = useState(false)
  const [publishGuideOpen, setPublishGuideOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    let active = true
    void loadInitialData().then((loaded) => {
      if (active) setData(loaded)
    })
    return () => {
      active = false
    }
  }, [])

  const updateData = useCallback((updater: (prev: RoamData) => RoamData) => {
    setData((prev) => {
      if (!prev) return prev
      const next = updater(prev)
      void saveLocalData(next)
      return next
    })
  }, [])

  const stats = useMemo(() => (data ? computeRoamStats(data) : null), [data])

  const memoryLockedCodes = useMemo(() => {
    const set = new Set<string>()
    if (!data) return set
    for (const m of data.memories) set.add(m.countryCode)
    return set
  }, [data])

  if (!data || !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1216] text-sm text-slate-400">
        正在加载你的旅行足迹...
      </div>
    )
  }

  const canEdit = isEditAllowed(data.profile)

  const handleToggleCountryVisited = (code: string) => {
    if (!canEdit) return
    const country = COUNTRY_BY_CODE[code]
    if (memoryLockedCodes.has(code)) {
      showToast(`${country?.nameZh ?? code} 已有回忆记录，将自动保持点亮`)
      return
    }
    updateData((prev) => {
      const exists = prev.visitedCountries.includes(code)
      const visitedCountries = exists
        ? prev.visitedCountries.filter((c) => c !== code)
        : [...prev.visitedCountries, code]
      showToast(
        exists
          ? `已取消点亮 ${country?.nameZh ?? code}`
          : `已点亮 ${country?.nameZh ?? code}`
      )
      return {
        ...prev,
        isDemo: false,
        visitedCountries,
      }
    })
  }

  const handleSelectMapCountry = (country: CountryInfo) => {
    if (canEdit && paintMode) {
      handleToggleCountryVisited(country.code)
      return
    }
    setDrawerSelection({ kind: 'country', country })
  }

  const handleSaveMemory = (saved: Memory) => {
    updateData((prev) => {
      const exists = prev.memories.some((m) => m.id === saved.id)
      const memories = exists
        ? prev.memories.map((m) => (m.id === saved.id ? saved : m))
        : [saved, ...prev.memories]

      const visitedCountries = prev.visitedCountries.includes(saved.countryCode)
        ? prev.visitedCountries
        : [...prev.visitedCountries, saved.countryCode]

      return {
        ...prev,
        isDemo: false,
        visitedCountries,
        memories,
      }
    })
    setMemoryModalState({ isOpen: false, mode: 'view', memory: null })
    showToast('回忆已保存')
  }

  const handleDeleteMemory = (memoryId: string) => {
    updateData((prev) => ({
      ...prev,
      isDemo: false,
      memories: prev.memories.filter((m) => m.id !== memoryId),
    }))
    setMemoryModalState({ isOpen: false, mode: 'view', memory: null })
    showToast('回忆已删除')
  }

  const handleSaveTrip = (saved: Trip) => {
    updateData((prev) => {
      const exists = prev.trips.some((t) => t.id === saved.id)
      const trips = exists
        ? prev.trips.map((t) => (t.id === saved.id ? saved : t))
        : [saved, ...prev.trips]

      const visitedSet = new Set([...prev.visitedCountries, ...saved.countryCodes])
      return {
        ...prev,
        isDemo: false,
        visitedCountries: Array.from(visitedSet),
        trips,
      }
    })
    setTripModalState({ isOpen: false, trip: null })
    showToast('旅程已保存')
  }

  const handleDeleteTrip = (tripId: string) => {
    updateData((prev) => ({
      ...prev,
      isDemo: false,
      trips: prev.trips.filter((t) => t.id !== tripId),
      memories: prev.memories.map((m) =>
        m.tripId === tripId ? { ...m, tripId: undefined } : m
      ),
    }))
    showToast('旅程已删除')
  }

  const handleImportFile = async (file: File) => {
    try {
      const imported = await importBackupJson(file)
      setData(imported)
      await saveLocalData(imported)
      showToast('备份数据已导入')
    } catch (err) {
      showToast(err instanceof Error ? err.message : '导入失败，请检查 JSON 文件格式')
    }
  }

  const handleClearDemo = () => {
    const blank = createBlankData()
    setData(blank)
    void saveLocalData(blank)
    setDrawerSelection(null)
    showToast('已清空示例数据，开始点亮你的第一站吧！')
  }

  const handleResetToPublished = async () => {
    const fresh = await resetToPublishedData()
    setData(fresh)
    setPublishGuideOpen(false)
    showToast('已重新加载线上发布的数据文件')
  }

  return (
    <div className="min-h-screen bg-[#0b1216] text-slate-100">
      <main>
        <HeroStatsPanel
          stats={stats}
          memories={data.memories}
          isDemo={data.isDemo}
          canEdit={canEdit}
          paintMode={paintMode}
          onTogglePaintMode={() => setPaintMode((prev) => !prev)}
          onSelectCountry={handleSelectMapCountry}
          onOpenCountryPicker={() => setCountryPickerOpen(true)}
          onOpenSharePoster={() => setSharePosterOpen(true)}
          onClearDemo={handleClearDemo}
        />

        <StoriesSection
          profile={data.profile}
          stats={stats}
          memories={data.memories}
          canEdit={canEdit}
          onOpenNewMemory={() =>
            setMemoryModalState({
              isOpen: true,
              mode: 'edit',
              memory: null,
            })
          }
          onOpenNewTrip={() => setTripModalState({ isOpen: true, trip: null })}
          onOpenMemory={(memory) =>
            setMemoryModalState({
              isOpen: true,
              mode: 'view',
              memory,
            })
          }
          onOpenContinent={(group) =>
            setDrawerSelection({ kind: 'continent', group })
          }
          onOpenYear={(group) => setDrawerSelection({ kind: 'year', group })}
          onOpenTrip={(group) => setDrawerSelection({ kind: 'trip', group })}
          onImportFile={(file) => void handleImportFile(file)}
          onExportBackup={() => {
            exportBackupJson(data, false)
            showToast('已导出 roam-data.json 备份文件')
          }}
          onOpenPublishGuide={() => setPublishGuideOpen(true)}
        />
      </main>

      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-slate-500">
        {data.profile.brand} · 记录去过的世界与在路上的故事
      </footer>

      <CollectionDrawer
        selection={drawerSelection}
        visitedCodeSet={stats.visitedCodeSet}
        memories={data.memories}
        trips={data.trips}
        canEdit={canEdit}
        onClose={() => setDrawerSelection(null)}
        onToggleCountryVisited={handleToggleCountryVisited}
        onOpenMemory={(memory) =>
          setMemoryModalState({ isOpen: true, mode: 'view', memory })
        }
        onAddMemoryForCountry={(countryCode, tripId) =>
          setMemoryModalState({
            isOpen: true,
            mode: 'edit',
            memory: null,
            presetCountryCode: countryCode,
            presetTripId: tripId,
          })
        }
        onEditTrip={(trip) => setTripModalState({ isOpen: true, trip })}
        onDeleteTrip={handleDeleteTrip}
      />

      <MemoryModal
        isOpen={memoryModalState.isOpen}
        mode={memoryModalState.mode}
        memory={memoryModalState.memory}
        presetCountryCode={memoryModalState.presetCountryCode}
        presetTripId={memoryModalState.presetTripId}
        trips={data.trips}
        canEdit={canEdit}
        onClose={() =>
          setMemoryModalState({ isOpen: false, mode: 'view', memory: null })
        }
        onSwitchToEdit={() =>
          setMemoryModalState((prev) => ({ ...prev, mode: 'edit' }))
        }
        onSave={handleSaveMemory}
        onDelete={handleDeleteMemory}
      />

      <TripModal
        isOpen={tripModalState.isOpen}
        trip={tripModalState.trip}
        onClose={() => setTripModalState({ isOpen: false, trip: null })}
        onSave={handleSaveTrip}
      />

      <CountryPickerModal
        isOpen={countryPickerOpen}
        visitedCodeSet={stats.visitedCodeSet}
        memoryLockedCodes={memoryLockedCodes}
        onClose={() => setCountryPickerOpen(false)}
        onToggleCountry={handleToggleCountryVisited}
      />

      <SharePosterModal
        isOpen={sharePosterOpen}
        data={data}
        onClose={() => setSharePosterOpen(false)}
      />

      <PublishGuideModal
        isOpen={publishGuideOpen}
        onClose={() => setPublishGuideOpen(false)}
        onExportForPublish={(readOnly) => {
          exportBackupJson(data, readOnly)
          showToast(
            readOnly
              ? '已导出访客只读版 roam-data.json'
              : '已导出完整可编辑版 roam-data.json'
          )
        }}
        onResetToPublished={() => void handleResetToPublished()}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-[#131e24]/95 px-5 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  )
}

export default App
