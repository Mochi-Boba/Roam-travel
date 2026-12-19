import { loadAllTrips } from '../content/trips'
import { BrandMark } from './BrandMark'
import {
  HandDrawnFilterSep,
  HandDrawnHeaderRule,
  HandDrawnNavCameraIcon,
  HandDrawnNavCircle,
  HandDrawnNavCompassIcon,
  HandDrawnTinyStar,
} from './HandDrawnAccents'

export type NavRoute = 'footprint' | 'moments'

interface NavbarProps {
  activeNav: NavRoute
  yearSpan?: string
  onNavigate: (hash: string) => void
}

const NAV_ITEMS: Array<{ id: NavRoute; label: string; hash: string }> = [
  { id: 'footprint', label: '足迹', hash: '#/' },
  { id: 'moments', label: '瞬间', hash: '#/moments' },
]

export function Navbar({ activeNav, yearSpan, onNavigate }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F3EC]/92 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-3">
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
          <HandDrawnFilterSep className="hidden h-4 w-2 text-[#CFC6B8] md:inline-block" />
          <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-[#8E8579] md:inline-block">
            Travel Journal
          </span>
        </div>

        {yearSpan && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none items-center gap-2 text-[10px] font-medium tabular-nums tracking-[0.24em] text-[#9A9082] lg:flex"
          >
            <HandDrawnTinyStar className="h-2.5 w-2.5 text-[#C65B3B]/75" />
            <span>{yearSpan}</span>
            <HandDrawnTinyStar className="h-2.5 w-2.5 text-[#C65B3B]/75" />
          </div>
        )}

        <nav className="flex items-center gap-4 sm:gap-6" aria-label="主导航">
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
                className={`relative inline-flex items-center gap-1.5 px-3 py-1 font-serif-editorial text-[15px] tracking-wide transition ${
                  isActive
                    ? 'font-semibold text-[#1E1B18]'
                    : 'font-normal text-[#6E665C] hover:text-[#1E1B18]'
                }`}
              >
                {item.id === 'footprint' ? (
                  <HandDrawnNavCompassIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-[#C65B3B]' : 'text-[#8E8579]'
                    }`}
                  />
                ) : (
                  <HandDrawnNavCameraIcon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-[#C65B3B]' : 'text-[#8E8579]'
                    }`}
                  />
                )}
                <span>{item.label}</span>
                {isActive && (
                  <HandDrawnNavCircle className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 h-[calc(100%+4px)] w-[calc(100%+8px)]" />
                )}
              </a>
            )
          })}
        </nav>
      </div>
      <HandDrawnHeaderRule className="pointer-events-none absolute inset-x-0 bottom-0 h-[5px] w-full" />
    </header>
  )
}
