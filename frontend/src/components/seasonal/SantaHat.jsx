// Gorro apoyado en la punta de la «N» de logo2.png. Las medidas son porcentajes
// del logotipo, así que escala con él; el contenedor debe ser `relative`.
// Volumen hecho con degradados (sin filtros SVG, que son caros en móvil).

// Mechones [x, y, radio] del ribete, de atrás hacia delante.
const BRIM_TUFTS = [
  [50, 154, 15], [70, 150, 16], [91, 147, 16], [112, 146, 17], [133, 145, 17],
  [154, 146, 17], [175, 147, 16], [196, 150, 16], [215, 154, 15],
  [44, 168, 15], [61, 171, 17], [82, 170, 18], [103, 169, 18], [124, 168, 19],
  [145, 168, 18], [166, 169, 18], [187, 170, 18], [207, 171, 17], [222, 167, 14],
]

const POMPOM_TUFTS = [
  [16, 92, 13], [28, 82, 13], [42, 88, 13], [47, 102, 13], [38, 115, 13],
  [22, 116, 13], [12, 105, 12], [30, 100, 19],
]

function Fur({ tufts }) {
  return tufts.map(([x, y, r]) => (
    <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="url(#hat-fur)" />
  ))
}

export default function SantaHat() {
  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      className="absolute left-[10.4%] top-[-26%] w-[15.5%] h-auto overflow-visible pointer-events-none"
    >
      <defs>
        <linearGradient id="hat-velvet" x1="0" y1="0.2" x2="1" y2="0.5">
          <stop offset="0" stopColor="#8E1622" />
          <stop offset="0.38" stopColor="#D0333F" />
          <stop offset="0.62" stopColor="#B82431" />
          <stop offset="1" stopColor="#6F0F1A" />
        </linearGradient>
        <linearGradient id="hat-tail" x1="0.75" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#E04A54" />
          <stop offset="0.45" stopColor="#BE2835" />
          <stop offset="1" stopColor="#7A121D" />
        </linearGradient>
        <linearGradient id="hat-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A0810" stopOpacity="0" />
          <stop offset="1" stopColor="#4A0810" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id="hat-fur" cx="0.42" cy="0.32" r="0.7">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#FBF6F3" />
          <stop offset="0.88" stopColor="#E9DCD6" />
          <stop offset="1" stopColor="#DCCAC2" />
        </radialGradient>
      </defs>

      <g transform="rotate(-16 132 164)">
        {/* Cuerpo */}
        <path d="M54 160C58 108 82 62 116 34c22-18 50-14 66 12 20 32 32 72 34 114Z" fill="url(#hat-velvet)" />
        {/* Pliegues */}
        <g fill="none" strokeLinecap="round">
          <path d="M168 50c14 26 20 58 20 92" stroke="#5E0B15" strokeWidth="7" opacity="0.35" />
          <path d="M158 56c10 26 13 54 12 86" stroke="#F0747B" strokeWidth="4" opacity="0.4" />
          <path d="M118 82c-10 18-15 38-16 60" stroke="#5E0B15" strokeWidth="6" opacity="0.3" />
          <path d="M130 84c-6 18-9 36-9 56" stroke="#F0747B" strokeWidth="5" opacity="0.35" />
        </g>
        {/* Sombra de la punta caída sobre el cuerpo y del cuerpo sobre el ribete */}
        <path d="M78 92c20-14 42-14 58-8 18-10 28-30 26-52l-40 6Z" fill="#4A0810" opacity="0.35" />
        <path d="M60 122h148l8 38H54Z" fill="url(#hat-shade)" />
        {/* Punta caída */}
        <path d="M164 28C126-4 58 14 22 88l26 16c18-26 46-36 78-28 24-8 42-26 38-48Z" fill="url(#hat-tail)" />
        <g fill="none" strokeLinecap="round">
          <path d="M142 24C104 12 66 34 42 76" stroke="#F58F94" strokeWidth="5" opacity="0.45" />
          <path d="M146 44c-32-4-66 12-90 44" stroke="#5E0B15" strokeWidth="5" opacity="0.35" />
        </g>
        <Fur tufts={POMPOM_TUFTS} />
        <Fur tufts={BRIM_TUFTS} />
      </g>
    </svg>
  )
}
