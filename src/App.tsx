import { useEffect, useMemo, useState } from 'react'
import { FootprintOverview } from './components/FootprintOverview'
import { MomentsGalleryView } from './components/MomentsGalleryView'
import { Navbar, type NavRoute } from './components/Navbar'
import { PhotoLightbox, type LightboxInput } from './components/PhotoLightbox'
import { TripDetailView } from './components/TripDetailView'
import { TripsArchiveView } from './components/TripsArchiveView'
import { SITE_CONFIG } from './content/site'
import { ALL_TRIPS } from './content/trips'
import { computeTravelStats } from './utils/travelStats'

type AppRoute =
  | { view: 'footprint' }
  | { view: 'trips' }
  | { view: 'trip'; tripId: string }
  | { view: 'moments' }

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/'
  if (clean === '/trips') return { view: 'trips' }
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

  const navigate = (hash: string) => {
    if (hash !== '#/trips') {
      setCountryFilter(null)
    }
    if (window.location.hash !== hash) {
      window.location.hash = hash
    } else {
      setRoute(parseHashRoute(hash))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeNav: NavRoute =
    route.view === 'moments'
      ? 'moments'
      : route.view === 'trips' || route.view === 'trip'
        ? 'trips'
        : 'footprint'

  const currentTrip =
    route.view === 'trip'
      ? ALL_TRIPS.find((t) => t.id === route.tripId) ?? null
      : null

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EC] text-[#1E1B18]">
      <Navbar
        brandName={SITE_CONFIG.brandName}
        activeNav={activeNav}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route.view === 'footprint' && (
          <FootprintOverview
            stats={stats}
            trips={ALL_TRIPS}
            onOpenTrip={(tripId) => navigate(`#/trip/${encodeURIComponent(tripId)}`)}
            onOpenTripsForCountry={(country) => {
              const relatedTrips = stats.tripsByCountry.get(country.code) ?? []
              if (relatedTrips.length === 1) {
                navigate(`#/trip/${encodeURIComponent(relatedTrips[0].id)}`)
              } else {
                setCountryFilter(country.code)
                navigate('#/trips')
              }
            }}
            onOpenAllTrips={() => {
              setCountryFilter(null)
              navigate('#/trips')
            }}
            onOpenLightbox={setLightboxInput}
          />
        )}

        {route.view === 'trips' && (
          <TripsArchiveView
            trips={ALL_TRIPS}
            years={stats.years}
            initialCountryCode={countryFilter}
            onClearCountryFilter={() => setCountryFilter(null)}
            onOpenTrip={(tripId) => navigate(`#/trip/${encodeURIComponent(tripId)}`)}
          />
        )}

        {route.view === 'trip' && (
          <TripDetailView
            trip={currentTrip}
            onBack={() => navigate('#/trips')}
            onOpenLightbox={setLightboxInput}
          />
        )}

        {route.view === 'moments' && (
          <MomentsGalleryView
            photos={stats.allPhotos}
            years={stats.years}
            onOpenLightbox={setLightboxInput}
          />
        )}
      </main>

      <footer className="border-t border-[#E5DFD3] py-8 text-center text-xs text-[#6E665C]">
        {SITE_CONFIG.brandName} · 世界足迹与旅行手账
      </footer>

      <PhotoLightbox
        input={lightboxInput}
        onClose={() => setLightboxInput(null)}
        onOpenTrip={(tripId) => navigate(`#/trip/${encodeURIComponent(tripId)}`)}
      />
    </div>
  )
}

export default App
