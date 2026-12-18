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

export function detectHotelBrand(name: string): HotelBrand {
  const lower = name.toLowerCase()
  if (lower.includes('智选') || lower.includes('holiday inn express')) return 'holiday_inn_express'
  if (lower.includes('皇冠假日') || lower.includes('crowne plaza')) return 'crowne_plaza'
  if (lower.includes('洲际') || lower.includes('intercontinental')) return 'intercontinental'
  if (lower.includes('voco') || lower.includes('沃科')) return 'voco'
  if (lower.includes('假日') || lower.includes('holiday inn')) return 'holiday_inn'
  if (lower.includes('亚斯广场赛道') || lower.includes('ihg')) return 'ihg'
  if (lower.includes('clarion') || lower.includes('克拉丽奥')) return 'clarion'
  if (lower.includes('quality') || lower.includes('凯富')) return 'quality'
  if (lower.includes('fosshotel') || lower.includes('福斯')) return 'fosshotel'
  if (lower.includes('101')) return 'hotel_101'
  if (lower.includes('丽思') || lower.includes('ritz')) return 'ritz'
  if (lower.includes('万豪') || lower.includes('marriott')) return 'marriott'
  if (lower.includes('希尔顿') || lower.includes('hilton')) return 'hilton'
  if (lower.includes('凯悦') || lower.includes('君悦') || lower.includes('柏悦') || lower.includes('hyatt')) return 'hyatt'
  if (lower.includes('四季') || lower.includes('four seasons')) return 'four_seasons'
  if (lower.includes('香格里拉') || lower.includes('shangri')) return 'shangri_la'
  if (lower.includes('丽嘉') || lower.includes('rihga')) return 'rihga'
  return 'default'
}

function HotelBrandIcon({ brand }: { brand: HotelBrand }) {
  if (brand === 'intercontinental') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="h-[18px] w-[18px] shrink-0"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="9.5" fill="#231F1B" />
        <circle
          cx="10"
          cy="10"
          r="7.4"
          fill="none"
          stroke="#C9A462"
          strokeWidth="1.05"
        />
        <path
          d="M7.6 6.2 H12.4 M10 6.2 V13.8 M7.6 13.8 H12.4"
          stroke="#C9A462"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (brand === 'crowne_plaza') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#7B1F54" />
        <text
          x="10"
          y="13.2"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="8.2"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="-0.3"
        >
          CP
        </text>
      </svg>
    )
  }

  if (brand === 'ihg') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#D96932" />
        <text
          x="10"
          y="12.8"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="6.8"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="-0.3"
        >
          IHG
        </text>
      </svg>
    )
  }

  if (brand === 'holiday_inn_express') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="h-[18px] w-[18px] shrink-0"
        aria-hidden="true"
      >
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#005A9C" />
        <path
          d="M6.3 5.2 V14.8 M13.7 5.2 V14.8 M6.3 10.1 Q10 8.9 13.7 10.1"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (brand === 'voco') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#E3A72F" />
        <text
          x="10"
          y="12.6"
          textAnchor="middle"
          fill="#1E1B18"
          fontSize="6.4"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="-0.3"
        >
          voco
        </text>
      </svg>
    )
  }

  if (brand === 'holiday_inn') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="h-[18px] w-[18px] shrink-0"
        aria-hidden="true"
      >
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#2E7D47" />
        <path
          d="M6.3 5.2 V14.8 M13.7 5.2 V14.8 M6.3 10.1 Q10 8.9 13.7 10.1"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (brand === 'marriott') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#9E2A2B" />
        <path
          d="M5.2 14.2 V6.2 L10 11.4 L14.8 6.2 V14.2"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (brand === 'hilton') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#183F73" />
        <path
          d="M6.4 5.5 V14.5 M13.6 5.5 V14.5 M6.4 10 H13.6"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (brand === 'hyatt') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9.5" fill="#3D342F" />
        <path
          d="M6.5 5.8 V14.2 M13.5 5.8 V14.2 M6.5 10 H13.5"
          stroke="#F3EAE0"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (brand === 'clarion') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9.5" fill="#1F1D1B" />
        <circle cx="10" cy="10" r="7.4" fill="none" stroke="#D9C6A3" strokeWidth="1" />
        <text
          x="10"
          y="13.5"
          textAnchor="middle"
          fill="#F6F1E7"
          fontSize="10"
          fontWeight="700"
          fontFamily="Georgia, serif"
        >
          C
        </text>
      </svg>
    )
  }

  if (brand === 'quality') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#1B4965" />
        <text
          x="10"
          y="13.6"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10.2"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          Q
        </text>
      </svg>
    )
  }

  if (brand === 'fosshotel') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#1D3557" />
        <text
          x="10"
          y="13.6"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10.2"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          F
        </text>
      </svg>
    )
  }

  if (brand === 'hotel_101') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="0.5" y="0.5" width="19" height="19" rx="4.5" fill="#181818" />
        <text
          x="10"
          y="12.7"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="7.4"
          fontWeight="800"
          fontFamily="sans-serif"
          letterSpacing="-0.4"
        >
          101
        </text>
      </svg>
    )
  }

  if (brand === 'ritz' || brand === 'four_seasons' || brand === 'shangri_la') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9.5" fill="#1F2B38" />
        <circle cx="10" cy="10" r="6.8" fill="none" stroke="#D4B475" strokeWidth="1" />
        <circle cx="10" cy="10" r="2.2" fill="#D4B475" />
      </svg>
    )
  }

  if (brand === 'rihga') {
    return (
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="9.5" fill="#1B2A4A" />
        <circle cx="10" cy="10" r="7.4" fill="none" stroke="#D4B475" strokeWidth="1" />
        <text
          x="10"
          y="13.5"
          textAnchor="middle"
          fill="#D4B475"
          fontSize="10"
          fontWeight="700"
          fontFamily="Georgia, serif"
        >
          R
        </text>
      </svg>
    )
  }

  return <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#1E1B18]" />
}

const HOTEL_MAP_BADGE_MAP: Record<HotelBrand, string> = {
  intercontinental:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#231F1B;color:#C9A462;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #C9A462;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:11px;font-weight:700;line-height:1;">I</span></div>',
  holiday_inn_express:
    '<div style="width:26px;height:26px;border-radius:7px;background:#005A9C;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">H</div>',
  crowne_plaza:
    '<div style="width:26px;height:26px;border-radius:7px;background:#7B1F54;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;letter-spacing:-0.4px;">CP</div>',
  voco:
    '<div style="width:26px;height:26px;border-radius:7px;background:#E3A72F;color:#1E1B18;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:7.5px;font-weight:800;letter-spacing:-0.3px;">voco</div>',
  holiday_inn:
    '<div style="width:26px;height:26px;border-radius:7px;background:#2E7D47;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;">H</div>',
  ihg:
    '<div style="width:26px;height:26px;border-radius:7px;background:#D96932;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:800;letter-spacing:-0.3px;">IHG</div>',
  clarion:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1F1D1B;color:#F6F1E7;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D9C6A3;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:10.5px;font-weight:700;line-height:1;">C</span></div>',
  quality:
    '<div style="width:26px;height:26px;border-radius:7px;background:#1B4965;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;">Q</div>',
  fosshotel:
    '<div style="width:26px;height:26px;border-radius:7px;background:#1D3557;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;">F</div>',
  hotel_101:
    '<div style="width:26px;height:26px;border-radius:7px;background:#181818;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:8.2px;font-weight:800;letter-spacing:-0.4px;">101</div>',
  marriott:
    '<div style="width:26px;height:26px;border-radius:7px;background:#9E2A2B;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">M</div>',
  hilton:
    '<div style="width:26px;height:26px;border-radius:7px;background:#183F73;color:#FFFFFF;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;">H</div>',
  hyatt:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#3D342F;color:#F3EAE0;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">H</div>',
  ritz:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1F2B38;color:#D4B475;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D4B475;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;">★</span></div>',
  four_seasons:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1F2B38;color:#D4B475;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D4B475;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;">★</span></div>',
  shangri_la:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1F2B38;color:#D4B475;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D4B475;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:700;">★</span></div>',
  rihga:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1B2A4A;color:#D4B475;border:2px solid #FBF9F4;box-shadow:0 2px 8px rgba(30,27,24,0.28);display:flex;align-items:center;justify-content:center;"><span style="width:18px;height:18px;border-radius:9999px;border:1px solid #D4B475;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:10.5px;font-weight:700;line-height:1;">R</span></div>',
  default:
    '<div style="width:26px;height:26px;border-radius:9999px;background:#1E1B18;color:#FBF9F4;border:2px solid #FBF9F4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(30,27,24,0.28);">宿</div>',
}

export function getHotelMapBadgeHtml(name: string): string {
  const brand = detectHotelBrand(name)
  return HOTEL_MAP_BADGE_MAP[brand]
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
