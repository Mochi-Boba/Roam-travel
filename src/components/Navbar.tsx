import { Moon, Sun } from 'lucide-react'
import { loadAllTrips } from '../content/trips'
import type { ThemeMode } from '../utils/theme'
import { BrandMark } from './BrandMark'

export type NavRoute = 'footprint' | 'moments'

interface NavbarProps {
  activeNav: NavRoute
  theme: ThemeMode
  onNavigate: (hash: string) => void
  onToggleTheme: () => void
}

const NAV_ITEMS: Array<{ id: NavRoute; label: string; hash: string }> = [
  { id: 'footprint', label: '足迹', hash: '#/' },
  { id: 'moments', label: '瞬间', hash: '#/moments' },
]

export function Navbar({
  activeNav,
  theme,
  onNavigate,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-page-translucent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('#/')
          }}
          aria-label="汤圆&粽"
          className="font-serif-editorial text-xl font-bold tracking-tight text-[var(--ink-1)] transition hover:text-[var(--accent)]"
        >
          <BrandMark />
        </a>

        <nav className="flex items-center gap-5 sm:gap-7" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id
            const prefetchRoute =
              item.id === 'moments'
                ? () => {
                    void import('./MomentsGalleryView')
                    void loadAllTrips()
                  }
                : undefined
            return (
              <a
                key={item.id}
                href={item.hash}
                onMouseEnter={prefetchRoute}
                onFocus={prefetchRoute}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(item.hash)
                }}
                className={`relative py-1 text-sm transition ${
                  isActive
                    ? 'font-semibold text-[var(--ink-1)]'
                    : 'font-normal text-[var(--ink-3)] hover:text-[var(--ink-1)]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)]" />
                )}
              </a>
            )
          })}

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? '切换暖纸日间模式' : '切换暖炭暗色模式'}
            aria-label={theme === 'dark' ? '切换暖纸日间模式' : '切换暖炭暗色模式'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--ink-3)] transition hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
