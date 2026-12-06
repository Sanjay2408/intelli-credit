// Realistic sample data for tests, Storybook and the keyless mock API
// (npm run dev:mock). The company is fictional.

import type {
  Assessment,
  CamSection,
  Chunk,
  GstValidation,
  ProcessedDocument,
  QueryResponse,
  Research,
  Swot,
  Verification,
} from '@/lib/api/types'

export const sampleChunks: Chunk[] = [
  {
    section: 'Statement of Profit and Loss',
    content:
      'Meridian Polymers Ltd. Revenue from operations FY24 ₹412.6 Cr (FY23 ₹368.2 Cr). Net profit ₹31.4 Cr. GSTIN 27AAACM4821K1Z3.',
    source: 'Meridian_AR_FY24.pdf',
    doc_type: 'annual',
  },
  {
    section: 'Borrowings',
    content: 'Term loans ₹96.0 Cr, working capital ₹42.5 Cr. DSCR 1.62x. No defaults reported.',
    source: 'Meridian_AR_FY24.pdf',
    doc_type: 'annual',
  },
]

export const sampleDocument: ProcessedDocument = {
  status: 'success',
  filename: 'Meridian_AR_FY24.pdf',
  num_chunks: sampleChunks.length,
  char_count: 48210,
  doc_type: 'annual',
  doc_type_label: 'Annual Report',
  company_name: 'Meridian Polymers Ltd',
  pans: ['AAACM4821K'],
  gstins: ['27AAACM4821K1Z3'],
  chunks: sampleChunks,
}

export const sampleAssessment: Assessment = {
  risk_score: 38,
  risk_band: 'Medium',
  decision: 'conditional',
  recommended_loan_cr: 45,
  interest_rate_pct: 10.25,
  tenor_months: 60,
  score_breakdown: {
    financial_health: 72,
    repayment_history: 81,
    collateral_coverage: 58,
    management_quality: 66,
    market_position: 61,
  },
  financial_overview: {
    annual_revenue_cr: 412.6,
    net_profit_cr: 31.4,
    total_debt_cr: 138.5,
    gst_turnover_cr: 405.9,
  },
  profitability_metrics: {
    net_margin_pct: 7.61,
    roe_pct: 14.2,
    dscr: 1.62,
    debt_equity: 0.84,
    interest_coverage: 3.9,
  },
  yearly_trend: [
    { year: 'FY22', revenue_cr: 301.4, profit_cr: 19.8, debt_cr: 121.0 },
    { year: 'FY23', revenue_cr: 368.2, profit_cr: 26.1, debt_cr: 129.7 },
    { year: 'FY24', revenue_cr: 412.6, profit_cr: 31.4, debt_cr: 138.5 },
  ],
  risk_alerts: [
    {
      severity: 'Medium',
      title: 'Customer concentration',
      detail: 'Top 3 customers are 46% of FY24 revenue.',
    },
    {
      severity: 'Low',
      title: 'Raw material exposure',
      detail: 'Polymer input prices track crude with a one-quarter lag.',
    },
  ],
  conditions: [
    'Exclusive charge on plant and machinery at Taloja with 1.25x cover.',
    'Quarterly stock statements; DSCR covenant of 1.3x tested annually.',
  ],
  reasoning:
    'Revenue grew 12% in FY24 with stable margins and a DSCR of 1.62x. Leverage is moderate at 0.84x D/E.\n\nCollateral cover is the weakest dimension, so the facility is sized below the request with a tighter covenant set.',
}

export const sampleCam: CamSection[] = [
  {
    title: '1. Applicant Details',
    type: 'fields',
    fields: [
      { label: 'Name of the Applicant', value: 'Meridian Polymers Ltd' },
      { label: 'Constitution', value: 'Public Limited Company' },
      { label: 'PAN', value: 'AAACM4821K' },
      { label: 'Date of Incorporation', value: 'To be verified' },
    ],
  },
  {
    title: '10. Risks Involved & Mitigants',
    type: 'risks',
    risks: [
      {
        risk: 'Customer concentration',
        category: 'Financial',
        mitigant: 'Assignment of receivables from top 3 buyers',
      },
    ],
  },
  {
    title: '12. Credit Analyst Recommendation',
    type: 'prose',
    content: 'Recommend ₹45 Cr term loan, conditional.',
  },
  {
    title: '13. Sanction Conditions',
    type: 'list',
    items: ['Exclusive charge on P&M', 'Quarterly stock statements'],
  },
]

export const sampleVerification: Verification = {
  structural_checks: [
    {
      check: 'PAN structure',
      value: 'AAACM4821K',
      result: 'valid',
      detail: 'Format OK. 4th character indicates holder type: Company.',
    },
    {
      check: 'GSTIN structure',
      value: '27AAACM4821K1Z3',
      result: 'valid',
      detail: 'Format OK. State code 27, embedded PAN matches.',
    },
  ],
  web_verification: {
    verdict: 'clear',
    findings: [
      { severity: 'Low', title: 'Active on MCA', detail: 'Company status listed as active.' },
    ],
    summary: 'No enforcement actions or defaulter listings found.',
  },
  disclaimer:
    'Structural + open-source verification. Authoritative confirmation requires the NSDL / GSTN APIs.',
}

export const sampleSwot: Swot = {
  summary: 'A growing mid-size polymer maker with good repayment record and concentrated demand.',
  strengths: ['12% revenue growth', 'DSCR 1.62x'],
  weaknesses: ['Top 3 customers are 46% of revenue'],
  opportunities: ['PLI incentives for specialty chemicals'],
  threats: ['Crude-linked input costs'],
}

export const sampleGst: GstValidation = {
  status: 'minor_mismatch',
  gst_turnover_cr: 405.9,
  bank_credits_cr: 398.2,
  books_revenue_cr: 412.6,
  variance_pct: 1.62,
  findings: [
    {
      severity: 'Low',
      title: 'Timing difference',
      detail: 'March invoices billed, collected in April.',
    },
  ],
  recommendation: 'Variance is within normal timing differences. No action needed.',
}

export const sampleResearch: Research = {
  summary: 'No adverse news in the last 24 months. Sector outlook stable.',
  insights: [
    {
      category: 'Regulatory',
      severity: 'Low',
      title: 'No SEBI or RBI actions',
      detail: 'No orders found.',
    },
  ],
}

export const sampleAnswer: QueryResponse = {
  answer: 'FY24 revenue from operations was ₹412.6 Cr, up from ₹368.2 Cr in FY23 (12.1% growth).',
  sources: [
    {
      section: 'Statement of Profit and Loss',
      source: 'Meridian_AR_FY24.pdf',
      score: 7.2,
      text: sampleChunks[0]!.content,
    },
  ],
}
