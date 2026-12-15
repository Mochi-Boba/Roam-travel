import { useEffect, useRef, useState } from 'react'
import { Download, X } from 'lucide-react'
import type { RoamData } from '../types/roam'
import {
  downloadPosterPng,
  getDefaultPosterDateLabel,
  renderPosterToCanvas,
} from '../utils/posterCanvas'

interface SharePosterModalProps {
  isOpen: boolean
  data: RoamData
  onClose: () => void
}

export function SharePosterModal({ isOpen, data, onClose }: SharePosterModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [brand, setBrand] = useState(data.profile.brand || 'ROAM')
  const [dateLabel, setDateLabel] = useState(getDefaultPosterDateLabel)
  const [showPercentile, setShowPercentile] = useState(true)
  const [resolution, setResolution] = useState<'1600' | '3200'>('1600')

  useEffect(() => {
    if (!isOpen) return
    setBrand(data.profile.brand || 'ROAM')
  }, [isOpen, data.profile.brand])

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return
    renderPosterToCanvas(canvasRef.current, data, {
      brand,
      dateLabel,
      showPercentile,
      width: 1600,
      height: 900,
    })
  }, [isOpen, data, brand, dateLabel, showPercentile])

  if (!isOpen) return null

  const handleDownload = () => {
    const w = resolution === '3200' ? 3200 : 1600
    const h = resolution === '3200' ? 1800 : 900
    downloadPosterPng(data, {
      brand,
      dateLabel,
      showPercentile,
      width: w,
      height: h,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1519] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">生成分享地图海报</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              16:9 高清深色卡片，适合分享到朋友圈、小红书或个人博客
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1216]">
          <canvas
            ref={canvasRef}
            className="block h-auto w-full"
            aria-label="世界足迹分享海报预览"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] text-slate-400">
              右下角署名 / 品牌
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-xs text-white focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">
              右下角日期水印
            </label>
            <input
              type="text"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-xs text-white focus:border-[#6cd9b8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] text-slate-400">导出清晰度</label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as '1600' | '3200')}
              className="w-full rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-xs text-white focus:border-[#6cd9b8] focus:outline-none"
            >
              <option value="1600">标准高清 1600 × 900</option>
              <option value="3200">超清 2× 3200 × 1800</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#131e24] px-3 py-2 text-xs text-slate-200">
              <span>显示超越比例</span>
              <input
                type="checkbox"
                checked={showPercentile}
                onChange={(e) => setShowPercentile(e.target.checked)}
                className="accent-[#ff5a36]"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10"
          >
            关闭
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a36] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#ff704f]"
          >
            <Download className="h-4 w-4" />
            <span>下载 PNG 海报</span>
          </button>
        </div>
      </div>
    </div>
  )
}
