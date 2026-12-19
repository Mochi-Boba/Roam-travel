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
