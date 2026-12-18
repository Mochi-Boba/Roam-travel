import { BedDouble } from 'lucide-react'

export type HotelBrand =
  | 'intercontinental'
  | 'crowne_plaza'
  | 'holiday_inn_express'
  | 'holiday_inn'
  | 'voco'
  | 'ihg'
  | 'clarion'
  | 'quality'
  | 'fosshotel'
  | 'hotel_101'
  | 'marriott'
  | 'hilton'
  | 'hyatt'
  | 'ritz'
  | 'four_seasons'
  | 'shangri_la'
  | 'rihga'
  | 'default'

const BRAND_MATCHERS: Array<[Exclude<HotelBrand, 'default'>, string[]]> = [
  ['holiday_inn_express', ['智选', 'holiday inn express']],
  ['crowne_plaza', ['皇冠假日', 'crowne plaza']],
  ['intercontinental', ['洲际', 'intercontinental']],
  ['voco', ['voco', '沃科']],
  ['holiday_inn', ['假日', 'holiday inn']],
  ['ihg', ['亚斯广场赛道', 'ihg']],
  ['clarion', ['clarion', '克拉丽奥']],
  ['quality', ['quality', '凯富']],
  ['fosshotel', ['fosshotel', '福斯']],
  ['hotel_101', ['101']],
  ['ritz', ['丽思', 'ritz']],
  ['marriott', ['万豪', 'marriott']],
  ['hilton', ['希尔顿', 'hilton']],
  ['hyatt', ['凯悦', '君悦', '柏悦', 'hyatt']],
  ['four_seasons', ['四季', 'four seasons']],
  ['shangri_la', ['香格里拉', 'shangri']],
  ['rihga', ['丽嘉', 'rihga']],
]

export function detectHotelBrand(name: string): HotelBrand {
  const lower = name.toLowerCase()
  for (const [brand, keywords] of BRAND_MATCHERS) {
    if (keywords.some((kw) => lower.includes(kw))) return brand
  }
  return 'default'
}

interface BrandSpec {
  shape: 'circle' | 'rounded'
  bg: string
  fg: string
  ring?: string
  glyph?: 'I' | 'H-wave' | 'M' | 'H' | 'star'
  text?: string
  serif?: boolean
  svgFontSize?: number
  svgY?: number
  svgTracking?: number
  mapLabel: string
  mapFontSize: string
  mapTracking?: string
}

const LUXURY_BRAND_SPEC: BrandSpec = {
  shape: 'circle',
  bg: '#1F2B38',
  fg: '#D4B475',
  ring: '#D4B475',
  glyph: 'star',
  mapLabel: '★',
  mapFontSize: '8px',
}

const HOTEL_BRAND_SPECS: Record<Exclude<HotelBrand, 'default'>, BrandSpec> = {
  intercontinental: {
    shape: 'circle',
    bg: '#231F1B',
    fg: '#C9A462',
    ring: '#C9A462',
    glyph: 'I',
    serif: true,
    mapLabel: 'I',
    mapFontSize: '11px',
  },
  crowne_plaza: {
    shape: 'rounded',
    bg: '#7B1F54',
    fg: '#FFFFFF',
    text: 'CP',
    svgFontSize: 8.2,
    svgY: 13.2,
    svgTracking: -0.3,
    mapLabel: 'CP',
    mapFontSize: '9.5px',
    mapTracking: '-0.4px',
  },
  ihg: {
    shape: 'rounded',
    bg: '#D96932',
    fg: '#FFFFFF',
    text: 'IHG',
    svgFontSize: 6.8,
    svgY: 12.8,
    svgTracking: -0.3,
    mapLabel: 'IHG',
    mapFontSize: '8px',
    mapTracking: '-0.3px',
  },
  holiday_inn_express: {
    shape: 'rounded',
    bg: '#005A9C',
    fg: '#FFFFFF',
    glyph: 'H-wave',
    mapLabel: 'H',
    mapFontSize: '12px',
  },
  voco: {
    shape: 'rounded',
    bg: '#E3A72F',
    fg: '#1E1B18',
    text: 'voco',
    svgFontSize: 6.4,
    svgY: 12.6,
    svgTracking: -0.3,
    mapLabel: 'voco',
    mapFontSize: '7.5px',
    mapTracking: '-0.3px',
  },
  holiday_inn: {
    shape: 'rounded',
    bg: '#2E7D47',
    fg: '#FFFFFF',
    glyph: 'H-wave',
    mapLabel: 'H',
    mapFontSize: '12px',
  },
  marriott: {
    shape: 'rounded',
    bg: '#9E2A2B',
    fg: '#FFFFFF',
    glyph: 'M',
    mapLabel: 'M',
    mapFontSize: '11px',
  },
  hilton: {
    shape: 'rounded',
    bg: '#183F73',
    fg: '#FFFFFF',
    glyph: 'H',
    mapLabel: 'H',
    mapFontSize: '11.5px',
  },
  hyatt: {
    shape: 'circle',
    bg: '#3D342F',
    fg: '#F3EAE0',
    glyph: 'H',
    mapLabel: 'H',
    mapFontSize: '11px',
  },
  clarion: {
    shape: 'circle',
    bg: '#1F1D1B',
    fg: '#F6F1E7',
    ring: '#D9C6A3',
    text: 'C',
    serif: true,
    svgFontSize: 10,
    svgY: 13.5,
    mapLabel: 'C',
    mapFontSize: '10.5px',
  },
  quality: {
    shape: 'rounded',
    bg: '#1B4965',
    fg: '#FFFFFF',
    text: 'Q',
    svgFontSize: 10.2,
    svgY: 13.6,
    mapLabel: 'Q',
    mapFontSize: '11.5px',
  },
  fosshotel: {
    shape: 'rounded',
    bg: '#1D3557',
    fg: '#FFFFFF',
    text: 'F',
    svgFontSize: 10.2,
    svgY: 13.6,
    mapLabel: 'F',
    mapFontSize: '11.5px',
  },
  hotel_101: {
    shape: 'rounded',
    bg: '#181818',
    fg: '#FFFFFF',
    text: '101',
    svgFontSize: 7.4,
    svgY: 12.7,
    svgTracking: -0.4,
    mapLabel: '101',
    mapFontSize: '8.2px',
    mapTracking: '-0.4px',
  },
  ritz: LUXURY_BRAND_SPEC,
  four_seasons: LUXURY_BRAND_SPEC,
  shangri_la: LUXURY_BRAND_SPEC,
  rihga: {
    shape: 'circle',
    bg: '#1B2A4A',
    fg: '#D4B475',
    ring: '#D4B475',
    text: 'R',
    serif: true,
    svgFontSize: 10,
    svgY: 13.5,
    mapLabel: 'R',
    mapFontSize: '10.5px',
  },
}

function HotelBrandIcon({ brand }: { brand: HotelBrand }) {
  if (brand === 'default') {
    return <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#1E1B18]" />
  }

  const spec = HOTEL_BRAND_SPECS[brand]
  const renderMark = () => {
    switch (spec.glyph) {
      case 'I':
        return (
          <path
            d="M7.6 6.2 H12.4 M10 6.2 V13.8 M7.6 13.8 H12.4"
            stroke={spec.fg}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )
      case 'H-wave':
        return (
          <path
            d="M6.3 5.2 V14.8 M13.7 5.2 V14.8 M6.3 10.1 Q10 8.9 13.7 10.1"
            fill="none"
            stroke={spec.fg}
            strokeWidth="1.85"
            strokeLinecap="round"
          />
        )
      case 'M':
        return (
          <path
            d="M5.2 14.2 V6.2 L10 11.4 L14.8 6.2 V14.2"
            fill="none"
            stroke={spec.fg}
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
      case 'H':
        return (
          <path
            d="M6.4 5.5 V14.5 M13.6 5.5 V14.5 M6.4 10 H13.6"
            stroke={spec.fg}
            strokeWidth={spec.shape === 'circle' ? '1.6' : '1.75'}
            strokeLinecap="round"
          />
        )
      case 'star':
        return <circle cx="10" cy="10" r="2.2" fill={spec.fg} />
      default:
        return (
          <text
            x="10"
            y={spec.svgY ?? 13.5}
            textAnchor="middle"
            fill={spec.fg}
            fontSize={spec.svgFontSize ?? 10}
            fontWeight={spec.serif ? '700' : '800'}
            fontFamily={spec.serif ? 'Georgia, serif' : 'sans-serif'}
            letterSpacing={spec.svgTracking}
          >
            {spec.text}
          </text>
        )
    }
  }

  return (
    <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      {spec.shape === 'circle' ? (
        <circle cx="10" cy="10" r="9.5" fill={spec.bg} />
      ) : (
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill={spec.bg} />
      )}
      {spec.ring && (
        <circle
          cx="10"
          cy="10"
          r={spec.glyph === 'star' ? '6.8' : '7.4'}
          fill="none"
          stroke={spec.ring}
          strokeWidth="1"
        />
      )}
      {renderMark()}
    </svg>
  )
}

function buildMapBadgeHtml(spec: BrandSpec): string {
  const radius = spec.shape === 'circle' ? '9999px' : '7px'
  const baseStyle = `width:26px;height:26px;border-radius:${radius};background:${spec.bg};color:${spec.fg};border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;`
  const fontStyle = `${spec.serif ? 'font-family:Georgia,serif;' : ''}font-size:${spec.mapFontSize};font-weight:${spec.serif || spec.glyph === 'star' ? '700' : '800'};${spec.mapTracking ? `letter-spacing:${spec.mapTracking};` : ''}`

  if (spec.ring) {
    return `<div style="${baseStyle}"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid ${spec.ring};display:flex;align-items:center;justify-content:center;${fontStyle}line-height:1;">${spec.mapLabel}</span></div>`
  }
  return `<div style="${baseStyle}${fontStyle}">${spec.mapLabel}</div>`
}

const HOTEL_MAP_BADGE_CACHE: Record<HotelBrand, string> = {
  ...(Object.fromEntries(
    Object.entries(HOTEL_BRAND_SPECS).map(([brand, spec]) => [brand, buildMapBadgeHtml(spec)])
  ) as Record<Exclude<HotelBrand, 'default'>, string>),
  default:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1E1B18;color:#FBF9F4;border:2px solid #FBF9F4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(30,27,24,0.28);">宿</div>',
}

export function getHotelMapBadgeHtml(name: string): string {
  return HOTEL_MAP_BADGE_CACHE[detectHotelBrand(name)]
}

export function HotelBadge({ name }: { name: string }) {
  const brand = detectHotelBrand(name)
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-[#2C2722]">
      <HotelBrandIcon brand={brand} />
      <span>{name}</span>
    </span>
  )
}
