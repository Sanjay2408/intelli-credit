// Money and ratio formatting. A credit memo with a wrong or misleading number is
// worse than one with a blank, so every formatter returns the DASH placeholder
// for missing or non-numeric input instead of rendering 0 or NaN.

export const DASH = '—'

type Num = number | string | null | undefined

/** Parses API or form input. Empty strings and non-finite values are "missing". */
export function toNumber(v: Num): number | null {
  if (v === null || v === undefined) return null
  if (typeof v === 'string' && v.trim() === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

/** ₹ crore, Indian digit grouping: 1234.5 -> "₹1,234.5 Cr". */
export function formatCr(v: Num): string {
  const n = toNumber(v)
  return n === null ? DASH : `₹${inr.format(n)} Cr`
}

export function formatPct(v: Num, digits = 2): string {
  const n = toNumber(v)
  return n === null ? DASH : `${Number(n.toFixed(digits))}%`
}

/** Plain ratio such as DSCR 1.45x or D/E 0.8. */
export function formatRatio(v: Num, suffix = ''): string {
  const n = toNumber(v)
  return n === null ? DASH : `${Number(n.toFixed(2))}${suffix}`
}

export function formatMonths(v: Num): string {
  const n = toNumber(v)
  if (n === null) return DASH
  const m = Math.round(n)
  return `${m} month${m === 1 ? '' : 's'}`
}

const dateFmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? DASH : dateFmt.format(d)
}

/** Safe file name from a company name: "Meridian Ind. Ltd" -> "Meridian_Ind_Ltd". */
export function fileSlug(name: string): string {
  return name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'company'
}
