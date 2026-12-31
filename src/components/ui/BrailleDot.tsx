import React from 'react'

// Standard 6-dot Braille patterns (dot indices 1..6: left col 1,2,3; right col 4,5,6)
const BRAILLE_PATTERNS: Record<string, number[]> = {
  '0': [2, 4, 5],
  '1': [1],
  '2': [1, 2],
  '3': [1, 4],
  '4': [1, 4, 5],
  '5': [1, 5],
  '6': [1, 2, 4],
  '7': [1, 2, 4, 5],
  '8': [1, 2, 5],
  '9': [2, 4],
  A: [1],
  B: [1, 2],
  C: [1, 4],
  D: [1, 4, 5],
  E: [1, 5],
  F: [1, 2, 4],
  G: [1, 2, 4, 5],
  H: [1, 2, 5],
  I: [2, 4],
  J: [2, 4, 5],
  K: [1, 3],
  L: [1, 2, 3],
  M: [1, 3, 4],
  N: [1, 3, 4, 5],
  O: [1, 3, 5],
  P: [1, 2, 3, 4],
  Q: [1, 2, 3, 4, 5],
  R: [1, 2, 3, 5],
  S: [2, 3, 4],
  T: [2, 3, 4, 5],
  U: [1, 3, 6],
  V: [1, 2, 3, 6],
  W: [2, 4, 5, 6],
  X: [1, 3, 4, 6],
  Y: [1, 3, 4, 5, 6],
  Z: [1, 3, 5, 6],
}

interface BrailleTextProps {
  text: string
  className?: string
  dotSize?: 'xs' | 'sm'
  active?: boolean
}

export const BrailleText: React.FC<BrailleTextProps> = ({
  text,
  className = '',
  dotSize = 'xs',
  active = false,
}) => {
  const chars = text.toUpperCase().slice(0, 3).split('')
  const gap = dotSize === 'xs' ? 1.5 : 2
  const r = dotSize === 'xs' ? 1.35 : 1.75
  const cellW = r * 4 + gap + 1
  const cellH = r * 6 + gap * 2 + 1

  return (
    <span
      className={`inline-flex items-center gap-[3px] select-none ${className}`}
      aria-hidden="true"
      title={`Braille: ${text}`}
    >
      {chars.map((ch, idx) => {
        const pattern = BRAILLE_PATTERNS[ch] || []
        const dots = [
          { n: 1, cx: r + 0.5, cy: r + 0.5 },
          { n: 2, cx: r + 0.5, cy: r * 3 + gap + 0.5 },
          { n: 3, cx: r + 0.5, cy: r * 5 + gap * 2 + 0.5 },
          { n: 4, cx: r * 3 + gap + 0.5, cy: r + 0.5 },
          { n: 5, cx: r * 3 + gap + 0.5, cy: r * 3 + gap + 0.5 },
          { n: 6, cx: r * 3 + gap + 0.5, cy: r * 5 + gap * 2 + 0.5 },
        ]
        return (
          <svg
            key={`${ch}-${idx}`}
            width={cellW}
            height={cellH}
            viewBox={`0 0 ${cellW} ${cellH}`}
            className="shrink-0"
          >
            {dots.map((d) => {
              const raised = pattern.includes(d.n)
              return (
                <circle
                  key={d.n}
                  cx={d.cx}
                  cy={d.cy}
                  r={raised ? r : r * 0.65}
                  fill={
                    raised
                      ? active
                        ? '#22d3ee'
                        : 'currentColor'
                      : 'currentColor'
                  }
                  opacity={raised ? 0.95 : 0.2}
                />
              )
            })}
          </svg>
        )
      })}
    </span>
  )
}
