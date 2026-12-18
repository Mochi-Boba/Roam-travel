import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { BackToTopButton } from './components/BackToTopButton'
import { BrandMark } from './components/BrandMark'
import { FootprintOverview } from './components/FootprintOverview'
import { Navbar, type NavRoute } from './components/Navbar'
import { PhotoLightbox, type LightboxInput } from './components/PhotoLightbox'
import { SITE_CONFIG } from './content/site'
import { ALL_TRIPS } from './content/trips'
import { computeTravelStats } from './utils/travelStats'

const TripDetailView = lazy(() =>
  import('./components/TripDetailView').then((m) => ({
    default: m.TripDetailView,
  }))
)
const MomentsGalleryView = lazy(() =>
  import('./components/MomentsGalleryView').then((m) => ({
    default: m.MomentsGalleryView,
  }))
)

const DEFAULT_TITLE = '汤圆🍡&粽🍙 · 世界足迹与旅行手账'

type AppRoute =
  | { view: 'footprint' }
  | { view: 'trip'; tripId: string }
  | { view: 'moments' }

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/'
  if (clean === '/moments') return { view: 'moments' }
  if (clean.startsWith('/trip/')) {
    return { view: 'trip', tripId: decodeURIComponent(clean.slice('/trip/'.length)) }
  }
  return { view: 'footprint' }
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '#/')
  )
  const [countryFilter, setCountryFilter] = useState<string | null>(null)
  const [lightboxInput, setLightboxInput] = useState<LightboxInput | null>(null)

  const currentViewRef = useRef<AppRoute['view']>(route.view)
  const footprintScrollYRef = useRef<number>(0)
  const restoreFootprintScrollRef = useRef<boolean>(false)

  currentViewRef.current = route.view

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseHashRoute(window.location.hash)
      if (currentViewRef.current === 'trip' && nextRoute.view === 'footprint') {
        restoreFootprintScrollRef.current = true
      }
      setRoute(nextRoute)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const stats = useMemo(
    () => computeTravelStats(SITE_CONFIG, ALL_TRIPS),
    []
  )

  const navigate = useCallback(
    (hash: string, options?: { scrollToTop?: boolean }) => {
      const scrollToTop = options?.scrollToTop ?? true
      if (scrollToTop) {
        restoreFootprintScrollRef.current = false
      }
      setCountryFilter(null)
      if (window.location.hash !== hash) {
        window.location.hash = hash
      } else {
        setRoute(parseHashRoute(hash))
      }
      if (scrollToTop) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    []
  )

  const handleClearCountryFilter = useCallback(() => {
    setCountryFilter(null)
  }, [])

  const handleOpenTrip = useCallback(
    (tripId: string) => {
      if (currentViewRef.current === 'footprint') {
        footprintScrollYRef.current = window.scrollY
      }
      restoreFootprintScrollRef.current = false
      navigate(`#/trip/${encodeURIComponent(tripId)}`)
    },
    [navigate]
  )

  const handleOpenTripsForCountry = useCallback(
    (country: { code: string }) => {
      const relatedTrips = stats.tripsByCountry.get(country.code) ?? []
      if (relatedTrips.length === 1) {
        if (currentViewRef.current === 'footprint') {
          footprintScrollYRef.current = window.scrollY
        }
        restoreFootprintScrollRef.current = false
        navigate(`#/trip/${encodeURIComponent(relatedTrips[0].id)}`)
      } else {
        setCountryFilter(country.code)
        document
          .getElementById('trips-section')
          ?.scrollIntoView({ behavior: 'smooth' })
      }
    },
    [stats.tripsByCountry, navigate]
  )

  const handleBackToFootprint = useCallback(() => {
    restoreFootprintScrollRef.current = true
    navigate('#/', { scrollToTop: false })
  }, [navigate])

  const handleCloseLightbox = useCallback(() => {
    setLightboxInput(null)
  }, [])

  const activeNav: NavRoute = route.view === 'moments' ? 'moments' : 'footprint'

  const currentTrip =
    route.view === 'trip'
      ? ALL_TRIPS.find((t) => t.id === route.tripId) ?? null
      : null

  useLayoutEffect(() => {
    if (route.view === 'footprint' && restoreFootprintScrollRef.current) {
      restoreFootprintScrollRef.current = false
      const targetY = footprintScrollYRef.current
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' })
      })
    }
  }, [route.view])

  useEffect(() => {
    if (route.view === 'trip' && currentTrip) {
      document.title = `${currentTrip.title} · ${SITE_CONFIG.brandName}`
    } else if (route.view === 'moments') {
      document.title = `旅途瞬间 · ${SITE_CONFIG.brandName}`
    } else {
      document.title = DEFAULT_TITLE
    }
  }, [route.view, currentTrip])

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EC] text-[#1E1B18]">
      <Navbar
        activeNav={activeNav}
        onNavigate={navigate}
      />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1240px] px-5 py-20 text-center text-xs text-[#8E8579]">
              加载中…
            </div>
          }
        >
          {route.view === 'footprint' && (
            <FootprintOverview
              stats={stats}
              trips={ALL_TRIPS}
              years={stats.years}
              countryFilter={countryFilter}
              onClearCountryFilter={handleClearCountryFilter}
              onOpenTrip={handleOpenTrip}
              onOpenTripsForCountry={handleOpenTripsForCountry}
            />
          )}

          {route.view === 'trip' && (
            <TripDetailView
              trip={currentTrip}
              onBack={handleBackToFootprint}
              onOpenLightbox={setLightboxInput}
            />
          )}

          {route.view === 'moments' && (
            <MomentsGalleryView
              photos={stats.allPhotos}
              onOpenLightbox={setLightboxInput}
            />
          )}
        </Suspense>
      </main>

      <footer className="border-t border-[#E5DFD3] py-8 text-center text-xs text-[#6E665C]">
        <BrandMark /> · 世界足迹与旅行手账
      </footer>

      <PhotoLightbox
        input={lightboxInput}
        onClose={handleCloseLightbox}
        onOpenTrip={handleOpenTrip}
      />

      <BackToTopButton hidden={Boolean(lightboxInput)} />
    </div>
  )
}

export default App
