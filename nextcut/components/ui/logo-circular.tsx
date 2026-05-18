'use client'

export function LogoCircular({ size = 120 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width={size} height={size}>
      <circle cx="150" cy="150" r="150" fill="#0e0e0e"/>
      <circle cx="150" cy="150" r="144" fill="none" stroke="#c9a84c" strokeWidth="1.2"/>
      <path d="M 60 95 L 60 195 L 82 195 L 82 128 L 148 195 L 170 195 L 170 95 L 148 95 L 148 162 L 82 95 Z" fill="#c9a84c"/>
      <path d="M 238 118 Q 185 118 185 150 Q 185 182 238 182 L 238 166 Q 203 166 203 150 Q 203 134 238 134 Z" fill="#c9a84c"/>
      <circle cx="180" cy="108" r="6" fill="none" stroke="#c9a84c" strokeWidth="2.5"/>
      <circle cx="180" cy="192" r="6" fill="none" stroke="#c9a84c" strokeWidth="2.5"/>
      <line x1="185" y1="113" x2="205" y2="142" stroke="#c9a84c" strokeWidth="2"/>
      <line x1="185" y1="187" x2="205" y2="158" stroke="#c9a84c" strokeWidth="2"/>
      <line x1="90" y1="212" x2="210" y2="212" stroke="#c9a84c" strokeWidth="0.8"/>
      <text x="150" y="236" textAnchor="middle" fontFamily="Arial, sans-serif"
            fontSize="15" letterSpacing="6" fill="#c9a84c">AGENCY</text>
    </svg>
  )
}
