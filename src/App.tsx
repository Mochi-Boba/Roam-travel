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
import { HandDrawnDashedRule } from './components/HandDrawnAccents'
import { Navbar, type NavRoute } from './components/Navbar'
import type { LightboxInput } from './components/PhotoLightbox'
import { SITE_CONFIG } from './content/site'
import {
  TRIP_METAS,
  TRIP_META_BY_ID,
  getCachedTripById,
  loadTripById,
} from './content/trips'
import type { TravelTrip } from './types/travel'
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
const PhotoLightbox = lazy(() =>
  import('./components/PhotoLightbox').then((m) => ({
    default: m.PhotoLightbox,
  }))
)

const TAGLINE = SITE_CONFIG.tagline ?? '世界足迹与旅行手账'
const DEFAULT_TITLE = `${SITE_CONFIG.brandName} · ${TAGLINE}`

type AppRoute =
  | { view: 'footprint' }
  | { view: 'trip'; tripId: string; initialDay?: number }
  | { view: 'moments' }

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/'
  const [rawPath, rawQuery = ''] = clean.split('?')
  if (rawPath === '/moments') return { view: 'moments' }
  if (rawPath.startsWith('/trip/')) {
    const tripId = decodeURIComponent(rawPath.slice('/trip/'.length))
    const params = new URLSearchParams(rawQuery)
    const dayParam = params.get('day')
    const parsedDay = dayParam ? Number.parseInt(dayParam, 10) : NaN
    const initialDay =
      Number.isInteger(parsedDay) && parsedDay > 0 ? parsedDay : undefined
    return { view: 'trip', tripId, initialDay }
  }
  return { view: 'footprint' }
}

function EditorialSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1240px] animate-pulse px-5 py-9 sm:px-8"
      aria-busy="true"
      aria-label="页面加载中"
    >
      <div className="h-56 w-full rounded-3xl bg-[#EAE3D7]/75 sm:h-72" />
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-64 rounded-2xl bg-[#EAE3D7]/60 lg:col-span-5" />
        <div className="space-y-4 lg:col-span-7">
          <div className="h-40 rounded-2xl bg-[#EAE3D7]/65" />
          <div className="h-40 rounded-2xl bg-[#EAE3D7]/55" />
        </div>
      </div>
    </div>
  )
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(typeof window !== 'undefined' ? window.location.hash : '#/')
  )
  const [countryFilter, setCountryFilter] = useState<string | null>(null)
  const [lightboxInput, setLightboxInput] = useState<LightboxInput | null>(null)
  const [loadedTrip, setLoadedTrip] = useState<TravelTrip | null>(null)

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
    () => computeTravelStats(SITE_CONFIG, TRIP_METAS),
    []
  )
  const yearSpan =
    stats.years.length > 1
      ? `${stats.years[stats.years.length - 1]} — ${stats.years[0]}`
      : (stats.years[0] ?? '')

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
    (tripId: string, dayNumber?: number) => {
      if (currentViewRef.current === 'footprint') {
        footprintScrollYRef.current = window.scrollY
      }
      restoreFootprintScrollRef.current = false
      const suffix =
        dayNumber && Number.isInteger(dayNumber) && dayNumber > 0
          ? `?day=${dayNumber}`
          : ''
      navigate(`#/trip/${encodeURIComponent(tripId)}${suffix}`, {
        scrollToTop: !suffix,
      })
    },
    [navigate]
  )

  const handleOpenTripsForCountry = useCallback(
    (country: { code: string }) => {
      const relatedTrips = stats.tripsByCountry.get(country.code) ?? []
      if (relatedTrips.length === 1) {
        handleOpenTrip(relatedTrips[0].id)
      } else {
        setCountryFilter(country.code)
        document
          .getElementById('trips-section')
          ?.scrollIntoView({ behavior: 'smooth' })
      }
    },
    [stats.tripsByCountry, handleOpenTrip]
  )

  const handleBackToFootprint = useCallback(() => {
    restoreFootprintScrollRef.current = true
    navigate('#/', { scrollToTop: false })
  }, [navigate])

  const handleCloseLightbox = useCallback(() => {
    setLightboxInput(null)
  }, [])

  const activeNav: NavRoute = route.view === 'moments' ? 'moments' : 'footprint'

  const activeTripId = route.view === 'trip' ? route.tripId : null
  const tripMeta = activeTripId ? TRIP_META_BY_ID[activeTripId] ?? null : null
  const cachedTrip = activeTripId ? getCachedTripById(activeTripId) : null
  const activeTrip =
    cachedTrip ?? (loadedTrip && loadedTrip.id === activeTripId ? loadedTrip : null)
  const isTripLoading = Boolean(tripMeta && !activeTrip)

  useEffect(() => {
    if (!activeTripId || !tripMeta || cachedTrip) return
    let active = true
    loadTripById(activeTripId).then((trip) => {
      if (active && trip) {
        setLoadedTrip(trip)
      }
    })
    return () => {
      active = false
    }
  }, [activeTripId, tripMeta, cachedTrip])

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
    if (route.view === 'trip' && tripMeta) {
      document.title = `${tripMeta.title} · ${SITE_CONFIG.brandName}`
    } else if (route.view === 'moments') {
      document.title = `旅途瞬间 · ${SITE_CONFIG.brandName}`
    } else {
      document.title = DEFAULT_TITLE
    }
  }, [route.view, tripMeta])

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EC] text-[#1E1B18]">
      <Navbar
        activeNav={activeNav}
        yearSpan={yearSpan}
        onNavigate={navigate}
      />

      <main className="flex-1">
        <Suspense fallback={<EditorialSkeleton />}>
          {route.view === 'footprint' && (
            <FootprintOverview
              stats={stats}
              trips={TRIP_METAS}
              years={stats.years}
              countryFilter={countryFilter}
              onClearCountryFilter={handleClearCountryFilter}
              onOpenTrip={handleOpenTrip}
              onOpenTripsForCountry={handleOpenTripsForCountry}
            />
          )}

          {route.view === 'trip' &&
            (isTripLoading ? (
              <EditorialSkeleton />
            ) : (
              <TripDetailView
                key={activeTrip?.id ?? 'not-found'}
                trip={activeTrip}
                initialDay={route.view === 'trip' ? route.initialDay : undefined}
                onBack={handleBackToFootprint}
                onOpenTrip={handleOpenTrip}
                onOpenLightbox={setLightboxInput}
              />
            ))}

          {route.view === 'moments' && (
            <MomentsGalleryView onOpenLightbox={setLightboxInput} />
          )}
        </Suspense>
      </main>

      <footer className="px-5 pb-10 pt-2 text-center text-xs text-[#6E665C] sm:px-8">
        <HandDrawnDashedRule className="mx-auto mb-7 h-2 w-full max-w-[1240px]" />
        <img
          src="./illustrations/footer-companions.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="mx-auto mb-3 h-20 w-auto select-none mix-blend-multiply sm:h-24"
        />
        <span className="inline-flex items-center gap-1.5 font-serif-editorial">
          <BrandMark />
          <span className="text-[#C8BFB0]">·</span>
          <span>{TAGLINE}</span>
        </span>
      </footer>

      {lightboxInput && (
        <Suspense fallback={null}>
          <PhotoLightbox
            input={lightboxInput}
            onClose={handleCloseLightbox}
            onOpenTrip={handleOpenTrip}
          />
        </Suspense>
      )}

      <BackToTopButton hidden={Boolean(lightboxInput)} />
    </div>
  )
}

export default App
