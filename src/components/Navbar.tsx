import { loadAllTrips } from '../content/trips'
import { BrandMark } from './BrandMark'
import { HandDrawnNavUnderline } from './HandDrawnAccents'

export type NavRoute = 'footprint' | 'moments'

interface NavbarProps {
  activeNav: NavRoute
  onNavigate: (hash: string) => void
}

const NAV_ITEMS: Array<{ id: NavRoute; label: string; hash: string }> = [
  { id: 'footprint', label: '足迹', hash: '#/' },
  { id: 'moments', label: '瞬间', hash: '#/moments' },
]

export function Navbar({ activeNav, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DFD3] bg-[#F6F3EC]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('#/')
          }}
          aria-label="汤圆&粽"
          className="font-serif-editorial text-xl font-bold tracking-tight text-[#1E1B18] transition hover:text-[#C65B3B]"
        >
          <BrandMark />
        </a>

        <nav className="flex items-center gap-6 sm:gap-8" aria-label="主导航">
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
                    ? 'font-semibold text-[#1E1B18]'
                    : 'font-normal text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                {item.label}
                {isActive && (
                  <HandDrawnNavUnderline className="pointer-events-none absolute -bottom-1 -left-0.5 -right-0.5 h-[6px]" />
                )}
              </a>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
