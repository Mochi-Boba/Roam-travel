function TangyuanIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="inline-block h-[1.08em] w-[1.08em] shrink-0 align-[-0.16em]"
      aria-hidden="true"
    >
      {/* 汤圆 */}
      <circle cx="8.8" cy="9.8" r="3.4" fill="#FFFDF8" stroke="#D9CFC0" strokeWidth="1" />
      <circle cx="15.2" cy="9.8" r="3.4" fill="#FFFDF8" stroke="#D9CFC0" strokeWidth="1" />
      <circle cx="12" cy="7.6" r="3.5" fill="#FFFFFF" stroke="#D9CFC0" strokeWidth="1" />
      {/* 汤圆高光与微红腮红 */}
      <circle cx="10.9" cy="6.6" r="0.85" fill="#F2E9DB" />
      <circle cx="7.9" cy="9.2" r="0.7" fill="#F2E9DB" />
      {/* 暖色小瓷碗 */}
      <path
        d="M3.5 11.8 C3.5 17.2 7.2 20 12 20 C16.8 20 20.5 17.2 20.5 11.8 Z"
        fill="#D67252"
        stroke="#A6462B"
        strokeWidth="1.1"
      />
      <ellipse
        cx="12"
        cy="11.8"
        rx="8.5"
        ry="1.7"
        fill="#F4E7D5"
        stroke="#A6462B"
        strokeWidth="1"
      />
      {/* 碗身细纹 */}
      <path
        d="M7.5 16.4 Q12 17.8 16.5 16.4"
        fill="none"
        stroke="#F6E9D8"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  )
}

function ZongziIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="inline-block h-[1.08em] w-[1.08em] shrink-0 align-[-0.16em]"
      aria-hidden="true"
    >
      {/* 背面棕叶角 */}
      <path
        d="M12 3.2 L19.6 17.2 Q12 20.4 4.4 17.2 Z"
        fill="#538D59"
        stroke="#36623B"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* 正面竹叶层次 */}
      <path
        d="M12 3.4 L19.2 16.8 Q13.5 18.6 9.5 13.5 Z"
        fill="#69A76E"
      />
      {/* 竹叶细脉 */}
      <path
        d="M9.6 11.5 L7.4 16.2 M14.2 10.6 L16.2 15.8"
        stroke="#3D6D43"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* 捆扎棉绳 */}
      <path
        d="M8.6 10.4 Q12.3 12.2 16.6 12.5 M7.3 13.2 Q12 15.1 17.7 14.5"
        fill="none"
        stroke="#E8D8BE"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      {/* 顶部小蝴蝶结 */}
      <circle cx="12.2" cy="11.6" r="1.1" fill="#F2E5CF" stroke="#9D835C" strokeWidth="0.6" />
    </svg>
  )
}

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-0.5">
      <span>汤圆</span>
      <TangyuanIcon />
      <span className="mx-0.5">&amp;</span>
      <span>粽</span>
      <ZongziIcon />
    </span>
  )
}
