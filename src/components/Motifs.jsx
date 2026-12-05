import { useId } from 'react'

export function LogoMark({ className = 'h-10 w-10' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Lambang gugusan pulau Kepulauan Riau"
    >
      <rect width="48" height="48" rx="5" fill="#073b42" />
      <circle cx="34" cy="13" r="5" fill="#d5a13a" />
      <path d="M5 32c4-8 9-8 13 0H5Z" fill="#a8d8d2" />
      <path d="M16 32c5-11 12-11 17 0H16Z" fill="#147d7a" />
      <path d="M32 32c3-6 7-6 10 0H32Z" fill="#f7f1e6" />
      <path d="M6 37c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2" stroke="#d5a13a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M6 42c3 0 3-2 6-2s3 2 6 2 3-2 6-2 3 2 6 2 3-2 6-2 3 2 6 2" stroke="#f7f1e6" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.55" />
    </svg>
  )
}

export function PucukRebung({ className = 'h-3 w-28', color = '#d5a13a' }) {
  const patternId = `rebung-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={patternId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 12 6 0l6 12" fill="none" stroke={color} strokeWidth="1.3" />
          <path d="M0 12 6 4l6 8" fill="none" stroke={color} strokeWidth="1.3" opacity="0.55" />
        </pattern>
      </defs>
      <rect width="120" height="12" fill={`url(#${patternId})`} />
    </svg>
  )
}

export function SectionDivider({ className = '' }) {
  return (
    <div className={`flex items-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      <PucukRebung className="h-3 w-20 shrink-0" />
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}

export function WaveDivider({ className = '', fill = '#fffaf1', flip = false }) {
  return (
    <svg
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <path
        d="M0 44c180 30 360 12 540 2 180-10 360-24 540-4 120 14 240 24 360 12v26H0V44Z"
        fill={fill}
      />
      <path
        d="M0 56c180 22 360 4 540-4 180-8 360-16 540 0 120 11 240 18 360 8"
        fill="none"
        stroke="#d5a13a"
        strokeWidth="2"
        opacity="0.55"
      />
    </svg>
  )
}

const CARD_PALETTES = [
  { bg: '#073b42', water: '#0b4f56', shallow: '#147d7a', sun: '#d5a13a', island: '#a8d8d2' },
  { bg: '#0b4f56', water: '#147d7a', shallow: '#1f918d', sun: '#d5a13a', island: '#f7f1e6' },
  { bg: '#7a2e35', water: '#8f3b44', shallow: '#b35a62', sun: '#d5a13a', island: '#f7f1e6' },
  { bg: '#147d7a', water: '#1f918d', shallow: '#3aa8a2', sun: '#d5a13a', island: '#073b42' },
]

export function CardMotif({ variant = 0, className = '' }) {
  const palette = CARD_PALETTES[variant % CARD_PALETTES.length]
  return (
    <svg
      viewBox="0 0 480 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="480" height="200" fill={palette.bg} />
      <circle cx="382" cy="54" r="30" fill={palette.sun} opacity="0.95" />
      <circle cx="382" cy="54" r="42" fill="none" stroke={palette.sun} strokeWidth="1.5" opacity="0.45" />
      <path d="M0 132c48-20 94-20 142 0s94 20 142 0 94-20 142 0 54 10 54 10v58H0v-68Z" fill={palette.water} />
      <path d="M0 154c48-16 94-16 142 0s94 16 142 0 94-16 142 0 54 8 54 8v38H0v-46Z" fill={palette.shallow} opacity="0.9" />
      <path d="M34 150c18-42 40-42 58 0H34Z" fill={palette.island} opacity="0.92" />
      <path d="M78 150c25-64 58-64 83 0H78Z" fill={palette.island} />
      <path d="M160 150c13-30 30-30 43 0h-43Z" fill={palette.island} opacity="0.75" />
      <path d="M196 150c18-46 42-46 60 0h-60Z" fill={palette.island} opacity="0.9" />
      <path d="M16 176c24 0 24-8 48-8s24 8 48 8 24-8 48-8 24 8 48 8 24-8 48-8 24 8 48 8 24-8 48-8 24 8 48 8" fill="none" stroke={palette.sun} strokeWidth="2" opacity="0.6" />
      <path d="M0 190c24 0 24-6 48-6s24 6 48 6 24-6 48-6 24 6 48 6 24-6 48-6 24 6 48 6 24-6 48-6 24 6 48 6 24-6 48-6" fill="none" stroke="#fffaf1" strokeWidth="1.4" opacity="0.35" />
      <g opacity="0.35" stroke={palette.sun} strokeWidth="1.4" fill="none">
        <path d="M310 118c14-18 28-18 42 0" />
        <path d="M322 118c8-10 16-10 24 0" />
      </g>
    </svg>
  )
}

export function ArchipelagoSketch({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 210"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 170c22-38 48-38 70 0H8Z" fill="#147d7a" opacity="0.9" />
      <path d="M60 170c30-70 68-70 98 0H60Z" fill="#073b42" />
      <path d="M150 170c18-42 42-42 60 0h-60Z" fill="#a8d8d2" />
      <path d="M196 170c26-58 58-58 84 0h-84Z" fill="#0b4f56" />
      <path d="M286 170c14-32 32-32 46 0h-46Z" fill="#d5a13a" opacity="0.85" />
      <path d="M10 190c22 0 22-6 44-6s22 6 44 6 22-6 44-6 22 6 44 6 22-6 44-6 22 6 44 6 22-6 44-6 22 6 44 6" fill="none" stroke="#d5a13a" strokeWidth="2" opacity="0.7" />
      <path d="M40 70c40-26 78-26 118 0" fill="none" stroke="#147d7a" strokeWidth="1.5" strokeDasharray="4 6" />
      <path d="M176 54c34-18 66-18 100 0" fill="none" stroke="#147d7a" strokeWidth="1.5" strokeDasharray="4 6" />
      <circle cx="40" cy="70" r="3" fill="#7a2e35" />
      <circle cx="158" cy="70" r="3" fill="#7a2e35" />
      <circle cx="176" cy="54" r="3" fill="#7a2e35" />
      <circle cx="276" cy="54" r="3" fill="#7a2e35" />
      <circle cx="310" cy="34" r="12" fill="#d5a13a" />
      <path d="M0 0h360v210H0z" fill="none" />
    </svg>
  )
}
