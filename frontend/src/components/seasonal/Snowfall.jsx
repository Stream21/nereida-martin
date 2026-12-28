import { Snowflake } from 'lucide-react'

// Valores fijos: cada copo es una capa pequeña que solo anima `transform` en CSS,
// sin JavaScript por fotograma. En móvil se muestran los 10 primeros.
const FLAKES = [
  { left: 6, size: 14, duration: 15, delay: -2, drift: 28, opacity: 0.55 },
  { left: 22, size: 10, duration: 19, delay: -11, drift: -22, opacity: 0.4 },
  { left: 37, size: 18, duration: 13, delay: -7, drift: 34, opacity: 0.5 },
  { left: 52, size: 11, duration: 20, delay: -16, drift: 20, opacity: 0.4 },
  { left: 66, size: 15, duration: 16, delay: -4, drift: -30, opacity: 0.55 },
  { left: 81, size: 10, duration: 18, delay: -13, drift: 24, opacity: 0.45 },
  { left: 93, size: 17, duration: 14, delay: -9, drift: -36, opacity: 0.5 },
  { left: 14, size: 12, duration: 17, delay: -14, drift: 26, opacity: 0.45 },
  { left: 45, size: 13, duration: 16, delay: -1, drift: -24, opacity: 0.5 },
  { left: 74, size: 12, duration: 21, delay: -18, drift: 30, opacity: 0.4 },
  { left: 2, size: 11, duration: 20, delay: -8, drift: 32, opacity: 0.4 },
  { left: 29, size: 16, duration: 15, delay: -12, drift: -28, opacity: 0.5 },
  { left: 59, size: 19, duration: 14, delay: -10, drift: 30, opacity: 0.45 },
  { left: 70, size: 10, duration: 22, delay: -20, drift: -20, opacity: 0.4 },
  { left: 87, size: 14, duration: 17, delay: -3, drift: 26, opacity: 0.5 },
  { left: 97, size: 12, duration: 19, delay: -15, drift: -34, opacity: 0.45 },
]

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={flake.left}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--snow-drift': `${flake.drift}px`,
          }}
        >
          <Snowflake size={flake.size} strokeWidth={1.75} />
        </span>
      ))}
    </div>
  )
}
