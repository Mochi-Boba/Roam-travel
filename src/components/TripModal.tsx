import { useEffect, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { COUNTRIES } from '../data/countries'
import type { Trip } from '../types/roam'
import { compressImageFile } from '../utils/image'

interface TripModalProps {
  isOpen: boolean
  trip: Trip | null
  onClose: () => void
  onSave: (trip: Trip) => void
}

const SORTED_COUNTRIES = [...COUNTRIES].sort((a, b) =>
  a.nameZh.localeCompare(b.nameZh, 'zh-CN')
)

export function TripModal({ isOpen, trip, onClose, onSave }: TripModalProps) {
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [countryCodes, setCountryCodes] = useState<string[]>([])
  const [countrySearch, setCountrySearch] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [summary, setSummary] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!isOpen) return
    setErrorMsg('')
    if (trip) {
      setTitle(trip.title)
      setStartDate(trip.startDate)
      setEndDate(trip.endDate ?? '')
      setCountryCodes(trip.countryCodes)
      setCoverImage(trip.coverImage ?? '')
      setSummary(trip.summary ?? '')
    } else {
      setTitle('')
      setStartDate(new Date().toISOString().slice(0, 10))
      setEndDate('')
      setCountryCodes([])
      setCoverImage('')
      setSummary('')
    }
    setCountrySearch('')
  }, [isOpen, trip])

  if (!isOpen) return null

  const toggleCountry = (code: string) => {
    setCountryCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    )
  }

  const handleCoverUpload = async (file: File | undefined) => {
    if (!file) return
    try {
      const compressed = await compressImageFile(file)
      setCoverImage(compressed)
    } catch {
      setErrorMsg('封面图片处理失败')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setErrorMsg('请填写旅程名称')
      return
    }
    onSave({
      id: trip?.id ?? `trip-${Date.now()}`,
      title: title.trim(),
      startDate: startDate || new Date().toISOString().slice(0, 10),
      endDate: endDate || undefined,
      countryCodes,
      coverImage: coverImage.trim() || undefined,
      summary: summary.trim() || undefined,
    })
  }

  const filteredCountries = SORTED_COUNTRIES.filter((c) => {
    if (!countrySearch.trim()) return true
    const q = countrySearch.trim().toLowerCase()
    return (
      c.nameZh.includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.code.toLowerCase() === q
    )
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1519] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <h2 className="text-lg font-bold text-white">
            {trip ? '编辑旅程' : '新建一段旅程'}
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
              旅程名称 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：2026 南美火山与高原之旅"
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                出发日期
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-sm text-white focus:border-[#6cd9b8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                返程日期（可选）
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-sm text-white focus:border-[#6cd9b8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              途经国家 / 地区（已选 {countryCodes.length} 个）
            </label>
            <input
              type="text"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              placeholder="搜索国家名..."
              className="mb-2 w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
            <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-white/[0.08] bg-[#131e24] p-2.5 sm:grid-cols-3">
              {filteredCountries.map((c) => {
                const selected = countryCodes.includes(c.code)
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => toggleCountry(c.code)}
                    className={`truncate rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      selected
                        ? 'bg-[#ff5a36] font-semibold text-white'
                        : 'text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    {c.nameZh}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              封面图（可选，未填时自动取旅程下第一条回忆照片）
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#131e24] px-3 py-2 text-xs text-slate-200 transition hover:border-[#6cd9b8]/60">
                <ImagePlus className="h-4 w-4 text-[#6cd9b8]" />
                <span>上传封面</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleCoverUpload(e.target.files?.[0])}
                />
              </label>
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="或输入图片 URL"
                className="flex-1 rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              旅程简介
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="一句话概括这段旅程..."
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#6cd9b8] focus:outline-none"
            />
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
            className="rounded-full bg-[#6cd9b8] px-5 py-2 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
          >
            保存旅程
          </button>
        </div>
      </form>
    </div>
  )
}
