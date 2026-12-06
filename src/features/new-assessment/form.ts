import type { AssessRequest, Chunk, ExtractedForm } from '@/lib/api/types'
import { toNumber } from '@/lib/format'

export interface CompanyFormValues {
  name: string
  sector: string
  loanCr: string
  revenue: string
  profit: string
  debt: string
  gstin: string
  notes: string
}

export type FormErrors = Partial<Record<keyof CompanyFormValues | 'documents', string>>

export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/

export const emptyForm = (company?: {
  name: string
  sector: string
  loanCr: string
}): CompanyFormValues => ({
  name: company?.name ?? '',
  sector: company?.sector ?? '',
  loanCr: company?.loanCr ?? '',
  revenue: '',
  profit: '',
  debt: '',
  gstin: '',
  notes: '',
})

/** Field-level validation, run before any LLM call is spent. */
export function validateForm(v: CompanyFormValues, chunkCount: number): FormErrors {
  const errors: FormErrors = {}
  if (!v.name.trim()) errors.name = 'Enter the company name.'
  if (chunkCount === 0) errors.documents = 'Upload at least one document.'

  const loan = toNumber(v.loanCr)
  if (v.loanCr.trim() !== '' && (loan === null || loan <= 0))
    errors.loanCr = 'Enter an amount above 0.'

  for (const key of ['revenue', 'debt'] as const) {
    const n = toNumber(v[key])
    if (v[key].trim() !== '' && (n === null || n < 0)) errors[key] = 'Must be 0 or more.'
  }
  // Profit can be negative (a loss), but must still be a number.
  if (v.profit.trim() !== '' && toNumber(v.profit) === null) errors.profit = 'Enter a number.'

  const gstin = v.gstin.trim().toUpperCase()
  if (gstin && !GSTIN_RE.test(gstin)) errors.gstin = 'GSTIN is 15 characters, e.g. 27AAACM1234F1Z5.'
  return errors
}

export function toAssessRequest(v: CompanyFormValues, chunks: Chunk[]): AssessRequest {
  return {
    company_name: v.name.trim(),
    sector: v.sector.trim(),
    requested_loan_cr: toNumber(v.loanCr) ?? 0,
    chunks,
    primary_insights: v.notes.trim(),
    annual_revenue_cr: toNumber(v.revenue),
    net_profit_cr: toNumber(v.profit),
    total_debt_cr: toNumber(v.debt),
    gstin: v.gstin.trim().toUpperCase() || null,
  }
}

/** Merge AI-extracted values without overwriting what the analyst typed. */
export function mergeExtracted(v: CompanyFormValues, data: ExtractedForm): CompanyFormValues {
  const str = (n: number | null | undefined, fallback: string) =>
    fallback.trim() !== '' || n === null || n === undefined ? fallback : String(n)
  return {
    ...v,
    name: v.name.trim() || data.company_name || '',
    sector: v.sector.trim() || data.sector || '',
    revenue: str(data.annual_revenue_cr, v.revenue),
    profit: str(data.net_profit_cr, v.profit),
    debt: str(data.total_debt_cr, v.debt),
    gstin: v.gstin.trim() || data.gstin || '',
  }
}
