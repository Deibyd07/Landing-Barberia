'use client'

interface LogoProps {
  size?:      'sm' | 'md' | 'lg'
  showText?:  boolean
  // bg=false omite el rectángulo de fondo — usar en contextos con su propio fondo
  bg?:        boolean
  // style se mezcla con los estilos por defecto del SVG
  style?:     React.CSSProperties
}

export function Logo({ size = 'md', showText = true, bg = true, style }: LogoProps) {
  const scales = { sm: 0.5, md: 0.7, lg: 1 }
  const scale = scales[size]

  const svgStyle: React.CSSProperties = {
    display:  'block',
    maxWidth: '100%',
    height:   'auto',
    ...style,  // permite que el padre sobreescriba alto/ancho
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 180"
      width={520 * scale}
      height={180 * scale}
      style={svgStyle}
    >
      {bg && (
        <>
          <rect x="0" y="0" width="520" height="180" rx="16" fill="#0e0e0e"/>
          <rect x="4" y="4" width="512" height="172" rx="14" fill="none" stroke="#2a2a2a" strokeWidth="1"/>
        </>
      )}

      {/* Icono NC */}
      <path d="M 50 45 L 50 145 L 70 145 L 70 78 L 125 145 L 145 145 L 145 45 L 125 45 L 125 112 L 70 45 Z" fill="#c9a84c"/>
      <path d="M 202 68 Q 158 68 158 90 Q 158 115 202 115 L 202 102 Q 173 102 173 90 Q 173 78 202 78 Z" fill="#c9a84c"/>

      {/* Tijera */}
      <circle cx="153" cy="61" r="5" fill="none" stroke="#c9a84c" strokeWidth="2"/>
      <circle cx="153" cy="120" r="5" fill="none" stroke="#c9a84c" strokeWidth="2"/>
      <line x1="157" y1="65" x2="173" y2="85" stroke="#c9a84c" strokeWidth="1.8"/>
      <line x1="157" y1="116" x2="173" y2="96" stroke="#c9a84c" strokeWidth="1.8"/>

      {/* Línea divisoria */}
      <line x1="225" y1="48" x2="225" y2="142" stroke="#c9a84c" strokeWidth="0.7"/>

      {showText && (
        <>
          <text x="255" y="106" fontFamily="Georgia, serif" fontSize="42" fontWeight="700" fill="#ffffff" letterSpacing="3">NEXT CUT</text>
          <line x1="255" y1="118" x2="500" y2="118" stroke="#c9a84c" strokeWidth="0.8"/>
          <text x="255" y="141" fontFamily="Arial, sans-serif" fontSize="17" letterSpacing="8" fill="#c9a84c">AGENCY</text>
        </>
      )}
    </svg>
  )
}
