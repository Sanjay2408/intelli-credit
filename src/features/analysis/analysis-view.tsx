'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { RiskGauge, TrendChart } from '@/components/charts'
import { FadeIn } from '@/components/feedback/fade-in'
import { FindingsGrid, Stat } from '@/components/feedback/findings'
import { SessionGate } from '@/components/feedback/session-gate'
import { PageHeader } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { formatCr, formatPct, formatRatio } from '@/lib/format'
import { useSession } from '@/lib/store/session-context'

export function AnalysisView() {
  const assessment = useSession((s) => s.assessment)
  const company = useSession((s) => s.company)

  return (
    <SessionGate
      title="AI analysis"
      subtitle="Risk gauge, financial KPIs and alerts"
      ready={assessment !== null}
      emptyTitle="No assessment yet"
      emptyDetail="Run a credit assessment to see the AI risk analysis."
    >
      {assessment && (
        <div>
          <PageHeader title="AI analysis" subtitle={`Financial intelligence for ${company.name}`}>
            <Button asChild>
              <Link href="/recommendation">
                Credit decision <ArrowRight aria-hidden />
              </Link>
            </Button>
          </PageHeader>

          <FadeIn className="mb-6 grid gap-4 lg:grid-cols-3">
            <Card className="flex flex-col items-center justify-center">
              <CardTitle className="mb-2 self-start">Risk score</CardTitle>
              <RiskGauge score={assessment.risk_score} band={assessment.risk_band} />
            </Card>
            <div className="grid grid-cols-2 gap-4 lg:col-span-2">
              <Stat
                label="Annual revenue"
                value={formatCr(assessment.financial_overview?.annual_revenue_cr)}
              />
              <Stat
                label="Net profit"
                value={formatCr(assessment.financial_overview?.net_profit_cr)}
              />
              <Stat
                label="Total debt"
                value={formatCr(assessment.financial_overview?.total_debt_cr)}
              />
              <Stat
                label="GST turnover"
                value={formatCr(assessment.financial_overview?.gst_turnover_cr)}
              />
            </div>
          </FadeIn>

          <FadeIn delay={0.05}>
            <Card className="mb-6">
              <CardTitle className="mb-4">Profitability and coverage</CardTitle>
              <dl className="grid grid-cols-2 gap-4 md:grid-cols-5">
                {[
                  ['Net margin', formatPct(assessment.profitability_metrics?.net_margin_pct)],
                  ['ROE', formatPct(assessment.profitability_metrics?.roe_pct)],
                  ['DSCR', formatRatio(assessment.profitability_metrics?.dscr, 'x')],
                  ['Debt / equity', formatRatio(assessment.profitability_metrics?.debt_equity)],
                  [
                    'Interest coverage',
                    formatRatio(assessment.profitability_metrics?.interest_coverage, 'x'),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col-reverse rounded-xl bg-ink/[0.03] p-4 text-center"
                  >
                    <dt className="mt-1 text-[11px] tracking-wide text-ink-faint uppercase">
                      {label}
                    </dt>
                    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </FadeIn>

          {(assessment.yearly_trend ?? []).length > 0 && (
            <Card className="mb-6">
              <CardTitle className="mb-4">Yearly financial trend (₹ Cr)</CardTitle>
              <TrendChart
                data={(assessment.yearly_trend ?? []).map((t) => ({
                  year: t.year,
                  Revenue: t.revenue_cr,
                  Profit: t.profit_cr,
                  Debt: t.debt_cr,
                }))}
              />
            </Card>
          )}

          <FindingsGrid title="Risk alerts" items={assessment.risk_alerts ?? []} />
        </div>
      )}
    </SessionGate>
  )
}
