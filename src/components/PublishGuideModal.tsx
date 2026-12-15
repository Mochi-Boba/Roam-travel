import { CheckCircle2, Download, Globe, Lock, RotateCcw, X } from 'lucide-react'

interface PublishGuideModalProps {
  isOpen: boolean
  onClose: () => void
  onExportForPublish: (readOnly: boolean) => void
  onResetToPublished: () => void
}

export function PublishGuideModal({
  isOpen,
  onClose,
  onExportForPublish,
  onResetToPublished,
}: PublishGuideModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1519] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">发布到线上个人主页（方案 B）</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              把你在本地整理好的足迹与回忆，一键打包发布给朋友看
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

        <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-300">
          <div className="rounded-2xl border border-white/[0.08] bg-[#131e24] p-4">
            <div className="flex items-center gap-2 font-semibold text-white">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6cd9b8] text-[11px] font-bold text-[#0b1216]">
                1
              </span>
              <span>导出你的发布配置文件</span>
            </div>
            <p className="mt-2 text-slate-400">
              点击下方按钮下载最新的 <code className="text-slate-200">roam-data.json</code>。
              如果选择「只读访客模式导出」，朋友打开你的网页时只会看到展示界面，不会看到编辑/删除按钮（你自己访问时在网址后加{' '}
              <code className="text-[#6cd9b8]">?edit=1</code> 即可临时恢复编辑）。
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onExportForPublish(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6cd9b8] px-4 py-1.5 text-xs font-semibold text-[#0b1216] transition hover:bg-[#84e3c6]"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>导出发布版 JSON（访客只读）</span>
              </button>
              <button
                type="button"
                onClick={() => onExportForPublish(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出完整可编辑备份</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#131e24] p-4">
            <div className="flex items-center gap-2 font-semibold text-white">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6cd9b8] text-[11px] font-bold text-[#0b1216]">
                2
              </span>
              <span>替换项目中的公共数据文件</span>
            </div>
            <p className="mt-2 text-slate-400">
              把下载的 <code className="text-slate-200">roam-data.json</code> 覆盖放到项目的{' '}
              <code className="text-[#ff5a36]">public/data/roam-data.json</code>。
              压缩后的照片会自动包含在 JSON 里，也可以直接放到{' '}
              <code className="text-slate-200">public/photos/</code> 后填写相对路径。
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#131e24] p-4">
            <div className="flex items-center gap-2 font-semibold text-white">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6cd9b8] text-[11px] font-bold text-[#0b1216]">
                3
              </span>
              <span>推送代码即可免费上线</span>
            </div>
            <p className="mt-2 text-slate-400">
              项目已内置 GitHub Pages 自动部署配置（<code className="text-slate-200">.github/workflows/deploy.yml</code>），也完全兼容 Vercel 和 Cloudflare Pages：
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#6cd9b8]" />
                <span>推送到 GitHub 仓库的 <code className="text-slate-200">main</code> 分支</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#6cd9b8]" />
                <span>在 Vercel / Cloudflare Pages / GitHub Pages 绑定仓库即可生成专属链接</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={onResetToPublished}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>放弃本地缓存，重载已发布 JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
            >
              知道了
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
