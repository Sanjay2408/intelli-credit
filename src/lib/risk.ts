import type { Decision, RiskBand } from '@/lib/api/types'

export function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0
  return Math.max(0, Math.min(100, Math.round(score)))
}

/** Mirrors the backend fallback in api/index.py: <35 Low, <65 Medium, else High. */
export function bandForScore(score: number): RiskBand {
  const s = clampScore(score)
  return s < 35 ? 'Low' : s < 65 ? 'Medium' : 'High'
}

/** The weights the backend prompt uses for the composite score. */
export const SCORE_DIMENSIONS = [
  { key: 'financial_health', label: 'Financial health', weight: 0.3 },
  { key: 'repayment_history', label: 'Repayment', weight: 0.25 },
  { key: 'collateral_coverage', label: 'Collateral', weight: 0.2 },
  { key: 'management_quality', label: 'Management', weight: 0.15 },
  { key: 'market_position', label: 'Market', weight: 0.1 },
] as const

export const DECISION_LABEL: Record<Decision, string> = {
  approved: 'Approved',
  conditional: 'Conditional approval',
  rejected: 'Rejected',
}

/** Point on the gauge's semicircle: 0 = far left, 100 = far right. */
export function gaugePoint(score: number, cx: number, cy: number, r: number) {
  const angle = Math.PI - (clampScore(score) / 100) * Math.PI
  return { x: cx + r * Math.cos(angle), y: cy - r * Math.sin(angle) }
}

/** Counts per band, for the dashboard distribution chart. */
export function bandCounts(items: { risk_band: RiskBand }[]): Record<RiskBand, number> {
  const counts: Record<RiskBand, number> = { High: 0, Medium: 0, Low: 0 }
  for (const it of items) if (it.risk_band in counts) counts[it.risk_band] += 1
  return counts
}
