import { useEffect, useState } from 'react'
import { HandDrawnPaperPlane } from './HandDrawnAccents'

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
      className="fixed bottom-6 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DFD3] bg-[#FBF9F4]/95 text-[#3A3530] shadow-md backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#C65B3B]/50 hover:text-[#C65B3B] sm:bottom-8 sm:right-7"
    >
      <HandDrawnPaperPlane className="h-5 w-5" />
    </button>
  )
}
