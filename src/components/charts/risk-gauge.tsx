import type { RiskBand } from '@/lib/api/types'
import { cn } from '@/lib/cn'
import { clampScore, gaugePoint } from '@/lib/risk'

const CX = 110
const CY = 110
const R = 84

const SEGMENTS = [
  { from: 1, to: 34, color: 'var(--color-risk-low)' },
  { from: 36, to: 64, color: 'var(--color-chart-3)' },
  { from: 66, to: 99, color: 'var(--color-risk-high)' },
]

const BAND_TEXT: Record<RiskBand, string> = {
  Low: 'text-risk-low',
  Medium: 'text-risk-medium',
  High: 'text-risk-high',
}

function arc(from: number, to: number) {
  const a = gaugePoint(from, CX, CY, R)
  const b = gaugePoint(to, CX, CY, R)
  return `M ${a.x} ${a.y} A ${R} ${R} 0 0 1 ${b.x} ${b.y}`
}

/** Semicircular 0-100 risk gauge. Higher means riskier. */
export function RiskGauge({ score, band }: { score: number; band: RiskBand }) {
  const value = clampScore(score)
  const needle = gaugePoint(value, CX, CY, R - 22)
  return (
    <figure
      className="flex flex-col items-center"
      aria-label={`Risk score ${value} out of 100, ${band} risk`}
    >
      <svg viewBox="0 0 220 130" className="w-full max-w-[260px]" role="img" aria-hidden>
        {SEGMENTS.map((s) => (
          <path
            key={s.from}
            d={arc(s.from, s.to)}
            stroke={s.color}
            strokeWidth={14}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <line
          data-testid="gauge-needle"
          x1={CX}
          y1={CY}
          x2={needle.x}
          y2={needle.y}
          stroke="var(--color-ink)"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={CX} cy={CY} r={6} fill="var(--color-ink)" />
      </svg>
      <figcaption className="-mt-3 text-center">
        <div className={cn('text-4xl font-semibold tracking-tight tabular-nums', BAND_TEXT[band])}>
          {value}
        </div>
        <div className="mt-0.5 text-xs font-semibold tracking-wider text-ink-faint uppercase">
          {band} risk
        </div>
      </figcaption>
    </figure>
  )
}
