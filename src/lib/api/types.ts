// Shapes returned by the FastAPI backend (api/index.py). The backend fills most
// numbers from an LLM reading the documents, so anything numeric can be null.

export type Severity = 'High' | 'Medium' | 'Low'
export type RiskBand = Severity
export type Decision = 'approved' | 'conditional' | 'rejected'

export interface Chunk {
  section: string
  content: string
  source: string
  doc_type: string
}

export interface ProcessedDocument {
  status: 'success'
  filename: string
  num_chunks: number
  char_count: number
  doc_type: string
  doc_type_label: string
  company_name: string
  pans: string[]
  gstins: string[]
  chunks: Chunk[]
}

export interface Finding {
  severity: Severity
  title: string
  detail: string
}

export interface StructuralCheck {
  check: string
  value: string
  result: 'valid' | 'invalid'
  detail: string
}

export type Verdict = 'clear' | 'caution' | 'red_flag' | 'inconclusive'

export interface Verification {
  structural_checks: StructuralCheck[]
  web_verification: { verdict: Verdict; findings: Finding[]; summary: string } | null
  disclaimer: string
}

export interface ExtractedForm {
  company_name?: string | null
  sector?: string | null
  annual_revenue_cr?: number | null
  net_profit_cr?: number | null
  total_debt_cr?: number | null
  gstin?: string | null
}

export interface ScoreBreakdown {
  financial_health?: number
  repayment_history?: number
  collateral_coverage?: number
  management_quality?: number
  market_position?: number
}

export interface CamField {
  label: string
  value: string
}

export type CamSection =
  | { title: string; type: 'fields'; fields?: CamField[] }
  | { title: string; type: 'prose'; content?: string }
  | {
      title: string
      type: 'risks'
      risks?: { risk: string; category: string; mitigant: string }[]
    }
  | { title: string; type: 'list'; items?: string[] }

export interface Assessment {
  risk_score: number
  risk_band: RiskBand
  decision: Decision
  recommended_loan_cr: number | null
  interest_rate_pct: number | null
  tenor_months: number | null
  score_breakdown?: ScoreBreakdown
  financial_overview?: {
    annual_revenue_cr?: number | null
    net_profit_cr?: number | null
    total_debt_cr?: number | null
    gst_turnover_cr?: number | null
  }
  profitability_metrics?: {
    net_margin_pct?: number | null
    roe_pct?: number | null
    dscr?: number | null
    debt_equity?: number | null
    interest_coverage?: number | null
  }
  yearly_trend?: { year: string; revenue_cr: number; profit_cr: number; debt_cr: number }[]
  risk_alerts?: Finding[]
  conditions?: string[]
  reasoning?: string
  cam_sections?: CamSection[]
}

export interface AssessRequest {
  company_name: string
  sector: string
  requested_loan_cr: number
  chunks: Chunk[]
  primary_insights: string
  annual_revenue_cr: number | null
  net_profit_cr: number | null
  total_debt_cr: number | null
  gstin: string | null
}

export interface QueryResponse {
  answer: string
  sources: { section: string; source: string; score: number; text: string }[]
}

export interface Swot {
  summary?: string
  strengths?: string[]
  weaknesses?: string[]
  opportunities?: string[]
  threats?: string[]
}

export type GstStatus = 'consistent' | 'minor_mismatch' | 'major_mismatch' | 'insufficient_data'

export interface GstValidation {
  status: GstStatus
  gst_turnover_cr: number | null
  bank_credits_cr: number | null
  books_revenue_cr: number | null
  variance_pct: number | null
  findings?: Finding[]
  recommendation?: string
}

export interface Research {
  summary?: string
  insights?: (Finding & { category?: string })[]
  raw_report?: string
}
