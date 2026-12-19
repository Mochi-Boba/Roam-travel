import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

interface BackToTopButtonProps {
  hidden?: boolean
}

export function BackToTopButton({ hidden = false }: BackToTopButtonProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let rafId: number | null = null

    const update = () => {
      rafId = null
      setVisible(window.scrollY > 520)
    }

    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
    }
  }, [])

  if (!visible || hidden) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="回到顶部"
      title="回到顶部"
      className="fixed bottom-6 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card-translucent)] text-[var(--ink-2)] shadow-md backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)] sm:bottom-8 sm:right-7"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  )
}
