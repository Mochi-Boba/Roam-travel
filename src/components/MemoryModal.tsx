import { useEffect, useState } from 'react'
import { Calendar, Edit3, ImagePlus, Link as LinkIcon, MapPin, Trash2, X } from 'lucide-react'
import { COUNTRIES, COUNTRY_BY_CODE } from '../data/countries'
import type { Memory, Trip } from '../types/roam'
import { compressImageFile } from '../utils/image'

interface MemoryModalProps {
  isOpen: boolean
  mode: 'view' | 'edit'
  memory: Memory | null
  presetCountryCode?: string
  presetTripId?: string
  trips: Trip[]
  canEdit: boolean
  onClose: () => void
  onSwitchToEdit: () => void
  onSave: (memory: Memory) => void
  onDelete: (memoryId: string) => void
}

const SORTED_COUNTRIES = [...COUNTRIES].sort((a, b) =>
  a.nameZh.localeCompare(b.nameZh, 'zh-CN')
)

export function MemoryModal({
  isOpen,
  mode,
  memory,
  presetCountryCode,
  presetTripId,
  trips,
  canEdit,
  onClose,
  onSwitchToEdit,
  onSave,
  onDelete,
}: MemoryModalProps) {
  const [title, setTitle] = useState('')
  const [countryCode, setCountryCode] = useState('JP')
  const [countrySearch, setCountrySearch] = useState('')
  const [city, setCity] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [tripId, setTripId] = useState('')
  const [story, setStory] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [photoUrlInput, setPhotoUrlInput] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setErrorMsg('')
    if (memory) {
      setTitle(memory.title)
      setCountryCode(memory.countryCode)
      setCity(memory.city ?? '')
      setDate(memory.date)
      setTripId(memory.tripId ?? '')
      setStory(memory.story)
      setPhotos(memory.photos ?? [])
      setTagsInput((memory.tags ?? []).join(', '))
    } else {
      setTitle('')
      setCountryCode(presetCountryCode || 'CN')
      setCity('')
      setDate(new Date().toISOString().slice(0, 10))
      setTripId(presetTripId || '')
      setStory('')
      setPhotos([])
      setTagsInput('')
    }
    setCountrySearch('')
    setPhotoUrlInput('')
  }, [isOpen, memory, presetCountryCode, presetTripId])

  if (!isOpen) return null

  const filteredCountries = SORTED_COUNTRIES.filter((c) => {
    if (!countrySearch.trim()) return true
    const q = countrySearch.trim().toLowerCase()
    return (
      c.nameZh.includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.code.toLowerCase() === q
    )
  })

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    setErrorMsg('')
    try {
      const compressed: string[] = []
      for (const file of Array.from(files)) {
        const dataUrl = await compressImageFile(file)
        compressed.push(dataUrl)
      }
      setPhotos((prev) => [...prev, ...compressed])
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '图片处理失败')
    } finally {
      setUploading(false)
    }
  }

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim()
    if (!trimmed) return
    setPhotos((prev) => [...prev, trimmed])
    setPhotoUrlInput('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setErrorMsg('请填写回忆标题')
      return
    }
    const tags = tagsInput
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter(Boolean)

    const payload: Memory = {
      id: memory?.id ?? `mem-${Date.now()}`,
      title: title.trim(),
      countryCode,
      city: city.trim() || undefined,
      date: date || new Date().toISOString().slice(0, 10),
      tripId: tripId || undefined,
      story: story.trim(),
      photos,
      tags: tags.length > 0 ? tags : undefined,
    }
    onSave(payload)
  }

  // View mode
  if (mode === 'view' && memory) {
    const country = COUNTRY_BY_CODE[memory.countryCode]
    const linkedTrip = memory.tripId
      ? trips.find((t) => t.id === memory.tripId)
      : undefined

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1519] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {memory.photos.length > 0 && (
            <div className="relative bg-black/40">
              <img
                src={memory.photos[0]}
                alt={memory.title}
                className="max-h-80 w-full object-cover"
              />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                aria-label="关闭"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="p-6 sm:p-8">
            {memory.photos.length === 0 && (
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="关闭"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 font-medium text-[#ff5a36]">
                <MapPin className="h-3.5 w-3.5" />
                {country?.nameZh ?? memory.countryCode}
                {memory.city ? ` · ${memory.city}` : ''}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar className="h-3.5 w-3.5" />
                {memory.date}
              </span>
              {linkedTrip && (
                <>
                  <span>·</span>
                  <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-slate-300">
                    {linkedTrip.title}
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-3 text-2xl font-extrabold text-white">
              {memory.title}
            </h2>

            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
              {memory.story || '暂无详细文字记录。'}
            </p>

            {memory.photos.length > 1 && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                {memory.photos.slice(1).map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`${memory.title}-${index + 2}`}
                    className="h-44 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            )}

            {memory.tags && memory.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {memory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {canEdit && (
              <div className="mt-7 flex items-center justify-end gap-2 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={() => onDelete(memory.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-4 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>删除回忆</span>
                </button>
                <button
                  type="button"
                  onClick={onSwitchToEdit}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#6cd9b8] px-4 py-1.5 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>编辑回忆</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Create / Edit mode
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1519] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <h2 className="text-lg font-bold text-white">
            {memory ? '编辑旅行回忆' : '记录一条新回忆'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              标题 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：冰河湖与第一道极光"
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                国家 / 地区 *
              </label>
              <input
                type="text"
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                placeholder="搜索国家名或代码..."
                className="mb-1.5 w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
              />
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-sm text-white focus:border-[#6cd9b8] focus:outline-none"
              >
                {filteredCountries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.nameZh} ({c.nameEn})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  城市 / 地点
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="例如：维克 / 东京"
                  className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  日期
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2 text-sm text-white focus:border-[#6cd9b8] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                所属旅程（可选）
              </label>
              <select
                value={tripId}
                onChange={(e) => setTripId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-sm text-white focus:border-[#6cd9b8] focus:outline-none"
              >
                <option value="">不关联特定旅程</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                标签（逗号或空格分隔）
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="例如：极光 摄影 自驾"
                className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              故事 / 心情记录
            </label>
            <textarea
              rows={4}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="写下那天发生的小事、风景或感受..."
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          {/* Photo upload & URL */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              照片（自动压缩本地保存，也可填外部图片链接）
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#131e24] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-[#6cd9b8]/60 hover:text-white">
                <ImagePlus className="h-4 w-4 text-[#6cd9b8]" />
                <span>{uploading ? '压缩处理中...' : '上传本地照片'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => void handleUploadFiles(e.target.files)}
                />
              </label>

              <div className="flex flex-1 items-center gap-1.5">
                <div className="relative flex-1">
                  <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    placeholder="或粘贴图片 URL（https://...）"
                    className="w-full rounded-xl border border-white/10 bg-[#131e24] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                >
                  添加
                </button>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {photos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="group relative h-24 overflow-hidden rounded-xl border border-white/10"
                  >
                    <img
                      src={photo}
                      alt={`预览 ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white opacity-90 transition hover:bg-red-500"
                      aria-label="移除照片"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="rounded-full bg-[#6cd9b8] px-5 py-2 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6] disabled:opacity-50"
          >
            保存回忆
          </button>
        </div>
      </form>
    </div>
  )
}
