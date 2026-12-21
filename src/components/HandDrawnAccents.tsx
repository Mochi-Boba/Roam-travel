export function HandDrawnCompassRose({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Outer hairline ring */}
      <circle
        cx="40"
        cy="42"
        r="24"
        stroke="#B8AFA0"
        strokeWidth="0.85"
        strokeOpacity="0.85"
      />
      <circle
        cx="40"
        cy="42"
        r="20.5"
        stroke="#C8BFB0"
        strokeWidth="0.6"
        strokeDasharray="2 3"
      />

      {/* Cardinal & intercardinal tick marks */}
      <path
        d="M40 15.5v4.5M40 64v4.5M13.5 42H18M62 42h4.5M21.2 23.2l2.8 2.8M56 58l2.8 2.8M58.8 23.2L56 26M24 58l-2.8 2.8"
        stroke="#9F9586"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* Intercardinal 4-point star (back layer) */}
      <path
        d="M27.5 29.5L40 38.2L52.5 29.5L43.8 42L52.5 54.5L40 45.8L27.5 54.5L36.2 42Z"
        fill="#EFEAE0"
        stroke="#A69C8D"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />

      {/* Cardinal 4-point star (light halves) */}
      <path
        d="M40 19.5L44.2 37.8L62.5 42L44.2 46.2L40 64.5L35.8 46.2L17.5 42L35.8 37.8Z"
        fill="#FBF9F4"
        stroke="#7D7468"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Shaded halves for classic engraved compass feel */}
      <path d="M40 19.5L40 42L44.2 37.8Z" fill="#C65B3B" fillOpacity="0.85" />
      <path d="M62.5 42L40 42L44.2 46.2Z" fill="#8E8579" fillOpacity="0.55" />
      <path d="M40 64.5L40 42L35.8 46.2Z" fill="#8E8579" fillOpacity="0.55" />
      <path d="M17.5 42L40 42L35.8 37.8Z" fill="#8E8579" fillOpacity="0.55" />

      {/* Center brass-like dot */}
      <circle cx="40" cy="42" r="2.1" fill="#FBF9F4" stroke="#6E665C" strokeWidth="0.9" />

      {/* Tiny terracotta North tip accent */}
      <circle cx="40" cy="12" r="2.2" fill="#C65B3B" />
    </svg>
  )
}

export function HandDrawnDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center gap-3 select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 260 12"
        preserveAspectRatio="none"
        className="h-2.5 flex-1"
        fill="none"
      >
        <path
          d="M1 6.5C28 3.6 54 9.1 84 6.2C118 3.1 152 8.7 188 5.9C216 3.8 239 7.6 259 6.1"
          stroke="#C5BCB0"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>

      <svg viewBox="0 0 18 18" className="h-4 w-4 shrink-0" fill="none">
        <path
          d="M9 1.6L10.9 7.1L16.4 9L10.9 10.9L9 16.4L7.1 10.9L1.6 9L7.1 7.1Z"
          stroke="#A89E90"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="9" r="1.1" fill="#C65B3B" />
      </svg>

      <svg
        viewBox="0 0 260 12"
        preserveAspectRatio="none"
        className="h-2.5 flex-1"
        fill="none"
      >
        <path
          d="M1 6.1C24 4.1 56 8.8 92 6.2C126 3.8 164 8.9 199 5.8C225 3.6 243 7.8 259 6.3"
          stroke="#C5BCB0"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export type TransportKind = 'flight' | 'rail' | 'bus' | 'ferry' | 'drive' | 'walk'

export function detectTransportKind(transport: string): TransportKind {
  if (/(飞机|乘机|航班)/.test(transport)) return 'flight'
  if (/(火车|高铁|地铁|港铁|电车|轻轨|新干线|JR|富士急行|小火车)/.test(transport)) {
    return 'rail'
  }
  if (/(游船|轮渡|渡轮|天星小轮|帆船|船)/.test(transport)) return 'ferry'
  if (/(包车|自驾|租车|驾车|打车|出租车)/.test(transport)) return 'drive'
  if (/(步行|徒步|citywalk|漫步)/i.test(transport)) return 'walk'
  return 'bus'
}

export function HandDrawnTransportIcon({
  transport,
  className = 'h-[18px] w-[18px] shrink-0',
}: {
  transport: string
  className?: string
}) {
  const kind = detectTransportKind(transport)
  const ink = '#3A3530'
  const accent = '#C65B3B'

  if (kind === 'flight') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M4.2 18.6c1.1-1.3 3-3.2 4.8-5.1L4.1 9.1c-.4-.3-.3-.9.2-1.1l1.7-.7c.3-.1.7-.1 1 .1l5.1 2.8 4-3.7c1.2-1.1 2.9-2 3.8-1.1.9.9 0 2.6-1.1 3.8l-3.7 4 2.8 5.1c.2.3.2.7.1 1l-.7 1.7c-.2.5-.8.6-1.1.2l-4.4-4.9c-1.9 1.8-3.8 3.7-5.1 4.8"
          stroke={ink}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 8.2l1.6 1.6"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M3.5 19.6l2.4-.5-.5-2.4"
          stroke={accent}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (kind === 'rail') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M6.8 6.6c0-1.9 1.4-3.1 5.2-3.1s5.2 1.2 5.2 3.1v8.7c0 1.4-1.1 2.4-2.5 2.4H9.3c-1.4 0-2.5-1-2.5-2.4V6.6Z"
          stroke={ink}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M7.1 11.4h9.8"
          stroke={ink}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M8.6 14.7h6.8"
          stroke={accent}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="9.6" cy="8.4" r="0.7" fill={ink} />
        <circle cx="14.4" cy="8.4" r="0.7" fill={ink} />
        <path
          d="M9.4 17.8L7.2 21M14.6 17.8L16.8 21M8.2 19.9h7.6"
          stroke={ink}
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (kind === 'ferry') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M4.2 14.8l1.6 3.1c.2.4.6.6 1.1.6h10.2c.5 0 .9-.2 1.1-.6l1.7-3.6c.2-.4-.1-.9-.6-.8-4 .7-8.7.6-14.2-.2-.5-.1-.9.4-.6.9l-.3.6Z"
          stroke={ink}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M7.3 13.5V9.6c0-.6.5-1 1-1h6.8c.6 0 1 .4 1 1v4.1"
          stroke={ink}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M10.1 8.5V6.1c0-.4.3-.7.7-.7h1.6c.4 0 .7.3.7.7v2.4"
          stroke={accent}
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M6.4 15.8c3.6.5 7.4.5 11.1 0"
          stroke={accent}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M3.2 20.6c1.5-.8 3-.8 4.4 0 1.4.8 3 .8 4.4 0 1.5-.8 3-.8 4.4 0 1.4.8 3 .8 4.4 0"
          stroke={ink}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (kind === 'drive') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M3.6 15.8v-2.6c0-.7.5-1.3 1.2-1.5l1.9-.5 1.8-3.3c.4-.7 1.1-1.1 1.9-1.1h4.1c.8 0 1.5.4 1.9 1.1l1.7 3.3 1.6.5c.6.2 1 .8 1 1.4v2.7c0 .6-.5 1-1 1H19M10.1 16.8h3.8M5 16.8h-.4c-.6 0-1-.4-1-1"
          stroke={ink}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.8 11.3h10.8"
          stroke={accent}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="7.6" cy="16.8" r="2.1" stroke={ink} strokeWidth="1.4" />
        <circle cx="16.4" cy="16.8" r="2.1" stroke={ink} strokeWidth="1.4" />
      </svg>
    )
  }

  if (kind === 'walk') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M8.6 11.2c-1.5 0-2.5-1.7-2.4-3.7.1-1.9 1.2-3.3 2.6-3.2 1.4.1 2.2 1.6 2.1 3.5-.1 1.9-1 3.4-2.3 3.4Z"
          stroke={ink}
          strokeWidth="1.4"
        />
        <path
          d="M7.6 13.6c-.8.1-1.3.9-1.1 1.8.2.9.9 1.4 1.6 1.3.7-.1 1.1-.8 1-1.7-.1-.8-.7-1.5-1.5-1.4Z"
          stroke={accent}
          strokeWidth="1.35"
        />
        <path
          d="M15.4 14.3c-1.5 0-2.4-1.6-2.3-3.5.1-1.9 1.1-3.3 2.5-3.2 1.4.1 2.3 1.6 2.2 3.5-.1 1.9-1.1 3.2-2.4 3.2Z"
          stroke={ink}
          strokeWidth="1.4"
        />
        <path
          d="M14.7 16.7c-.8.1-1.2.8-1.1 1.7.1.9.8 1.4 1.5 1.3.7-.1 1.2-.8 1.1-1.7-.1-.8-.7-1.4-1.5-1.3Z"
          stroke={accent}
          strokeWidth="1.35"
        />
      </svg>
    )
  }

  // Default: bus
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M4.2 8.2c0-1.6 1.3-2.9 2.9-2.9h9.8c1.6 0 2.9 1.3 2.9 2.9v7.1c0 .9-.7 1.6-1.6 1.6h-.7M6.5 16.9h-.7c-.9 0-1.6-.7-1.6-1.6V8.2M10.5 16.9h4.6"
        stroke={ink}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.4 11.4h15.2"
        stroke={ink}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M6.2 14.1h11.6"
        stroke={accent}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M9.4 5.5v5.8M14.6 5.5v5.8"
        stroke={ink}
        strokeWidth="1.2"
      />
      <circle cx="8.5" cy="17.1" r="1.9" stroke={ink} strokeWidth="1.4" />
      <circle cx="16.3" cy="17.1" r="1.9" stroke={ink} strokeWidth="1.4" />
    </svg>
  )
}

export function HandDrawnNavCircle({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 92 38"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M17 6.8C38 2.4 72 3.2 84.5 11.5C92.8 17 88.2 28.4 70.5 32.8C50.2 37.8 16.4 35.8 7.5 26.8C1.2 20.4 4.2 10.6 25.5 5.6"
        stroke="#C65B3B"
        strokeWidth="1.55"
        strokeOpacity="0.86"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HandDrawnNavCompassIcon({ className = 'h-3.5 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="6.8" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M11.8 6.2l-1.5 4.1-4.1 1.5 1.5-4.1 4.1-1.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="0.85" fill="#C65B3B" />
    </svg>
  )
}

export function HandDrawnNavCameraIcon({ className = 'h-3.5 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M2.6 6.8c0-.8.6-1.4 1.4-1.4h2.1l1-1.7h3.8l1 1.7H14c.8 0 1.4.6 1.4 1.4v6.6c0 .8-.6 1.4-1.4 1.4H4c-.8 0-1.4-.6-1.4-1.4V6.8Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="12.9" cy="7.6" r="0.65" fill="#C65B3B" />
    </svg>
  )
}

export function HandDrawnHeaderRule({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 6"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 3.4C140 2.1 290 4.5 470 3.1C650 1.8 830 4.4 1020 3.0C1110 2.3 1165 3.6 1200 3.1"
        stroke="#DED7CA"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HandDrawnTinyStar({ className = 'h-2.5 w-2.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={className} fill="none" aria-hidden="true">
      <path
        d="M7 1.2L8.4 5.6L12.8 7L8.4 8.4L7 12.8L5.6 8.4L1.2 7L5.6 5.6Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function HandDrawnPaperPlane({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12.2 3.2L5.1 17.9l5.3-2.5 1.8 2.9 1.6-3.1 5.1 2.2L12.2 3.2Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M12.2 3.4l-1.8 12M12.2 3.4l1.6 11.8"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M12.2 19.8c0 .6-.2 1.1-.6 1.5"
        stroke="#C65B3B"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="1.5 2"
      />
    </svg>
  )
}

export function HandDrawnArrow({
  direction,
  className = 'h-5 w-5',
}: {
  direction: 'left' | 'right'
  className?: string
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      {direction === 'left' ? (
        <>
          <path
            d="M19.2 12.2c-4.3-.4-9.2.3-13.9-.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M10.4 6.6c-1.8 2.1-3.5 3.7-5.4 5.4 1.9 1.5 3.6 3.3 5.2 5.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M4.8 11.9c4.3.4 9.2-.3 13.9.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M13.6 6.6c1.8 2.1 3.5 3.7 5.4 5.4-1.9 1.5-3.6 3.3-5.2 5.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}

export function HandDrawnFilterSep({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 20" className={className} fill="none" aria-hidden="true">
      <path
        d="M4.2 1.8C3.2 6.8 5.1 12.6 3.9 18.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HandDrawnShuffleIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M3.6 7.4c3.4-.2 5.2 1.8 7.5 4.8 2.4 3.1 4.4 4.8 9 4.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3.6 16.8c3.3.1 5.1-1.5 6.8-3.8M13.6 9.8c1.6-1.8 3.4-2.8 6.5-2.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.4 4.6c1.1 1 2 1.8 3 2.5-1.1.8-2 1.7-2.9 2.7"
        stroke="#C65B3B"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.4 14.3c1.1 1 2 1.8 3 2.5-1.1.8-2 1.7-2.9 2.7"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HandDrawnPinIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden="true">
      <path
        d="M10 17.5c-1.8-2.6-5.2-6-5.2-9.4a5.2 5.2 0 1 1 10.4 0c0 3.4-3.4 6.8-5.2 9.4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="10" cy="8.1" r="1.9" fill="#C65B3B" />
    </svg>
  )
}

export function HandDrawnContinentIcon({
  continent,
  className = 'h-3.5 w-3.5 shrink-0',
}: {
  continent: 'asia' | 'europe' | 'north_america' | 'south_america' | 'africa' | 'oceania'
  className?: string
}) {
  switch (continent) {
    case 'asia':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M2.2 14.2h13.6M4.2 14.2l4.2-8.2c.3-.6.9-.6 1.2 0l4.2 8.2"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.8 9.2c.9.5 1.8.2 2.2-.3.5.5 1.3.8 2.2.3"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'europe':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M3 14.2h12M4.4 14.2V7.6c0-.8.6-1.4 1.4-1.4h.4M13.6 14.2V7.6c0-.8-.6-1.4-1.4-1.4h-.4"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M5.8 14.2v-2.4a3.2 3.2 0 0 1 6.4 0v2.4M6.2 6.2L9 3.6l2.8 2.6"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'north_america':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M9 15.2V4.1M9 4.2l-3.7 4.4h2.5l-2.9 3.8h8.2l-2.9-3.8h2.5L9 4.2Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'south_america':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M2.2 13.8l4.4-7.4 2.8 4.4 2.2-2.6 4.2 5.6H2.2Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.4 4.2c1-.4 1.8-.3 2.5.1"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'africa':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M2 13.8l5.2-8.4 5.2 8.4H2Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M10.4 10.6l2.4-3.7 3.4 6.9h-3.8"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'oceania':
      return (
        <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
          <path
            d="M3.2 11.4h11.6l-1.5 2.4H4.7l-1.5-2.4ZM9 11.2V4.1M9 4.2l4.4 5.8H9"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M2.5 15.6c1.5-.6 2.9-.6 4.4 0s2.9.6 4.3 0 2.9-.6 4.3 0"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      )
  }
}

export function HandDrawnBrushBar({
  percent,
  active = false,
}: {
  percent: number
  active?: boolean
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const endX = clamped > 0 ? Math.max(18, Math.min(234, (clamped / 100) * 234)) : 0
  const midX = endX * 0.52
  const fill = active ? '#B04C2E' : '#C65B3B'

  return (
    <svg
      viewBox="0 0 240 14"
      preserveAspectRatio="xMidYMid meet"
      className="mt-1.5 block h-3.5 w-full"
      aria-hidden="true"
    >
      {/* Subtle hand-drawn ruler end ticks */}
      <path
        d="M2 4.4v5.2M238 4.6v4.8"
        stroke="#CFC7B8"
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Pencil dashed track */}
      <path
        d="M3.5 7.2C48 6.4 98 7.9 148 6.8C188 6.1 216 7.5 236.5 7.0"
        fill="none"
        stroke="#CFC7B8"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="3.2 4.2"
      />
      {clamped > 0 && (
        <g>
          {/* Tapered terracotta watercolor brush stroke */}
          <path
            d={`M2.5 7.1C2.6 4.7 6.2 4.1 ${midX.toFixed(1)} 4.5C${(endX - 4).toFixed(1)} 4.7 ${(endX + 0.5).toFixed(1)} 5.6 ${(endX + 0.5).toFixed(1)} 7.0C${(endX + 0.5).toFixed(1)} 8.6 ${(endX - 3.5).toFixed(1)} 9.4 ${midX.toFixed(1)} 9.5C6.5 9.8 2.4 9.5 2.5 7.1Z`}
            fill={fill}
            fillOpacity={active ? 0.94 : 0.86}
          />
          {/* Subtle lighter watercolor highlight */}
          <path
            d={`M6.5 6.0C${(midX * 0.8).toFixed(1)} 5.3 ${(endX - 6).toFixed(1)} 5.8 ${(endX - 3).toFixed(1)} 6.1`}
            fill="none"
            stroke="#E89F81"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.52"
          />
          {/* Hand-inked endpoint dot */}
          <circle cx={endX + 1.5} cy={7} r={2.1} fill={fill} opacity={active ? 1 : 0.92} />
        </g>
      )}
    </svg>
  )
}

export function HandDrawnWorldStamp({
  percentLabel,
  className = '',
}: {
  percentLabel: string
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 88 88"
      className={`-rotate-[8deg] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Outer imperfect solid rubber-stamp ring */}
      <path
        d="M44 6.5C64.2 6.2 81.4 22.8 81.5 43.8C81.6 64.9 65.1 81.8 44.2 81.5C23.1 81.2 6.3 64.7 6.5 43.6C6.7 22.7 23.6 6.8 44 6.5Z"
        stroke="#B5583A"
        strokeWidth="1.45"
        strokeOpacity="0.68"
      />
      {/* Inner dashed stamp ring */}
      <circle
        cx="44"
        cy="44"
        r="32.5"
        stroke="#B5583A"
        strokeWidth="0.95"
        strokeDasharray="2.5 2.8"
        strokeOpacity="0.52"
      />

      {/* Tiny hand-drawn globe icon */}
      <g transform="translate(44 26)" stroke="#B5583A" strokeOpacity="0.72" strokeWidth="1.05">
        <circle cx="0" cy="0" r="8.2" />
        <ellipse cx="0" cy="0" rx="3.8" ry="8.2" />
        <path d="M-8 0h16" strokeLinecap="round" />
      </g>

      {/* Subtle inner divider ticks */}
      <path
        d="M17 44h4M67 44h4"
        stroke="#B5583A"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.48"
      />

      {/* Centered percentage numeral */}
      <text
        x="44"
        y="52"
        textAnchor="middle"
        fill="#A9482A"
        fillOpacity="0.88"
        fontFamily="Songti SC, Noto Serif SC, Georgia, serif"
        fontSize="14.5"
        fontWeight="700"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {percentLabel}
      </text>

      {/* Micro stamp label */}
      <text
        x="44"
        y="65.5"
        textAnchor="middle"
        fill="#B5583A"
        fillOpacity="0.72"
        fontSize="6.1"
        fontWeight="600"
        letterSpacing="1.6"
      >
        WORLD LOG
      </text>
      <circle cx="24" cy="63.5" r="0.9" fill="#B5583A" fillOpacity="0.55" />
      <circle cx="64" cy="63.5" r="0.9" fill="#B5583A" fillOpacity="0.55" />
    </svg>
  )
}

export function HandDrawnDashedRule({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 8"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 4.3C62 3.1 124 5.2 192 3.8C256 2.9 312 5.1 359 3.9"
        stroke="#D4CBB9"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeDasharray="4 5"
      />
    </svg>
  )
}

export function HandDrawnNumberHighlight({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 18"
      preserveAspectRatio="none"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.2 10.6C12.8 6.4 42.5 5.2 61.6 7.4C62.8 10.2 61.9 13.8 59.5 14.9C41.2 16.4 13.2 16.2 3.4 14.8C1.2 14.2 1 12.1 2.2 10.6Z"
        fill="#C65B3B"
        fillOpacity="0.18"
      />
    </svg>
  )
}

export function HandDrawnMapShip({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="pointer-events-none"
      opacity="0.68"
      aria-hidden="true"
    >
      {/* Hull */}
      <path
        d="M-11 3.5c2 3.2 5.2 4.6 11 4.6s9-1.4 11-4.6H-11Z"
        fill="#FBF9F4"
        stroke="#8C8274"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      {/* Mast */}
      <path
        d="M0 3.5V-12.5"
        stroke="#8C8274"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {/* Main & jib sails */}
      <path
        d="M0.6 -11.2c5.4 2.2 7.5 6.8 6.8 11.4H0.6V-11.2Z"
        fill="#FBF9F4"
        stroke="#9A9081"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      <path
        d="M-0.8 -9.2c-3.8 2.1-5.4 5.5-5.1 9.4h5.1V-9.2Z"
        fill="#EFEAE0"
        stroke="#9A9081"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Tiny terracotta pennant */}
      <path
        d="M0 -12.5l4.2 -1.2-0.6 2.6L0 -11.2Z"
        fill="#C65B3B"
      />
      {/* Gentle ocean ripples */}
      <path
        d="M-15 10.6c2.8-.9 5.5-.9 8.2 0s5.4.9 8.2 0 5.4-.9 8.2 0"
        fill="none"
        stroke="#AEA495"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M-9 13.4c2.1-.6 4.1-.6 6.2 0s4.1.6 6.2 0"
        fill="none"
        stroke="#C5BCB0"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </g>
  )
}

export function HandDrawnAtlasCorner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M2.5 15.5V4.8c0-1.2 1-2.3 2.3-2.3H15.5"
        stroke="#BEB4A4"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M5.5 5.5L7.6 3.4L5.5 1.3L3.4 3.4Z"
        fill="#FBF9F4"
        stroke="#BEB4A4"
        strokeWidth="0.8"
      />
    </svg>
  )
}

export function HandDrawnZoomFrame({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path
        d="M7.8 2.4C14 1.9 19.6 2.3 24.4 2.7C27.9 3 29.5 4.8 29.6 8.3C29.8 14.1 29.5 19.2 29.3 24.1C29.1 27.6 27.3 29.3 23.8 29.5C18.2 29.8 13.4 29.4 7.9 29.2C4.5 29 2.8 27.2 2.6 23.7C2.3 18.2 2.6 13.1 2.9 7.8C3.1 4.5 4.7 2.7 7.8 2.4Z"
        stroke="#C8BFB0"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HandDrawnPlusIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M9.1 3.4c-.2 3.8.2 7.5-.1 11.2M3.4 9.1c3.7-.3 7.5.1 11.2-.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HandDrawnMinusIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M3.6 9.1c3.6-.3 7.3.1 10.8-.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HandDrawnResetIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <path
        d="M4.2 7.2a5.4 5.4 0 1 1 1.1 6.1"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M3.4 4.1l.7 3.4 3.4-.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function HandDrawnCalendarIcon({ className = 'h-3.5 w-3.5 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" aria-hidden="true">
      <rect
        x="2.4"
        y="4.2"
        width="13.2"
        height="11.2"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M5.8 2.6v2.8M12.2 2.6v2.8M2.8 7.5h12.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="11.8" cy="11.4" r="1.2" fill="#C65B3B" />
    </svg>
  )
}
