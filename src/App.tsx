import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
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

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash))
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const stats = useMemo(
    () => computeTravelStats(SITE_CONFIG, ALL_TRIPS),
    []
  )

  const navigate = useCallback((hash: string) => {
    setCountryFilter(null)
    if (window.location.hash !== hash) {
      window.location.hash = hash
    } else {
      setRoute(parseHashRoute(hash))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleClearCountryFilter = useCallback(() => {
    setCountryFilter(null)
  }, [])

  const handleOpenTrip = useCallback(
    (tripId: string) => {
      navigate(`#/trip/${encodeURIComponent(tripId)}`)
    },
    [navigate]
  )

  const handleOpenTripsForCountry = useCallback(
    (country: { code: string }) => {
      const relatedTrips = stats.tripsByCountry.get(country.code) ?? []
      if (relatedTrips.length === 1) {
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
    navigate('#/')
  }, [navigate])

  const handleCloseLightbox = useCallback(() => {
    setLightboxInput(null)
  }, [])

  const activeNav: NavRoute = route.view === 'moments' ? 'moments' : 'footprint'

  const currentTrip =
    route.view === 'trip'
      ? ALL_TRIPS.find((t) => t.id === route.tripId) ?? null
      : null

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
    </div>
  )
}

export default App
