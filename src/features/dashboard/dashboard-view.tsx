'use client'

import { ArrowRight, FilePlus2 } from 'lucide-react'
import Link from 'next/link'
import { RiskDistributionChart, RiskHistoryChart } from '@/components/charts'
import { FadeIn } from '@/components/feedback/fade-in'
import { Stat } from '@/components/feedback/findings'
import { EmptyState, PageHeader } from '@/components/feedback/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate } from '@/lib/format'
import { bandCounts, DECISION_LABEL } from '@/lib/risk'
import { useHydrated, useSession } from '@/lib/store/session-context'
import { severityTone } from '@/components/feedback/findings'

export function DashboardView() {
  const hydrated = useHydrated()
  const history = useSession((s) => s.history)
  const company = useSession((s) => s.company)
  const assessment = useSession((s) => s.assessment)

  // Static header renders on the server and paints first; data waits for hydration.
  const header = (
    <PageHeader title="Portfolio dashboard" subtitle="Overview of your credit assessments">
      <Button asChild>
        <Link href="/new">
          Start assessment <ArrowRight aria-hidden />
        </Link>
      </Button>
    </PageHeader>
  )
  if (!hydrated)
    return (
      <div>
        {header}
        <Skeleton className="h-96" />
      </div>
    )

  const counts = bandCounts(history)
  const distribution = (['Low', 'Medium', 'High'] as const)
    .filter((b) => counts[b] > 0)
    .map((name) => ({ name, value: counts[name] }))
  const recent = history
    .slice(0, 8)
    .reverse()
    .map((h, i) => ({
      name: h.company.slice(0, 12) || `#${i + 1}`,
      score: h.risk_score,
      band: h.risk_band,
    }))

  return (
    <div>
      {header}

      {company.name && assessment && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tracking-wide text-ink-faint uppercase">
              Active session
            </div>
            <div className="mt-0.5 font-semibold">{company.name}</div>
          </div>
          <Button asChild variant="secondary">
            <Link href="/analysis">
              Open analysis <ArrowRight aria-hidden />
            </Link>
          </Button>
        </Card>
      )}

      <FadeIn className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total assessments" value={history.length} />
        <Stat label="High risk" value={counts.High} />
        <Stat label="Medium risk" value={counts.Medium} />
        <Stat label="Low risk" value={counts.Low} />
      </FadeIn>

      {history.length === 0 ? (
        <EmptyState
          title="No assessments yet"
          detail="Upload financial documents (PDF, Excel, CSV, Word, text or scanned images) and run your first AI credit assessment."
          icon={<FilePlus2 className="size-6 text-accent" aria-hidden />}
        />
      ) : (
        <FadeIn delay={0.05} className="grid gap-4 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardTitle className="mb-4">Risk score history</CardTitle>
            <RiskHistoryChart data={recent} />
          </Card>
          <Card className="lg:col-span-2">
            <CardTitle className="mb-4">Risk distribution</CardTitle>
            <RiskDistributionChart data={distribution} />
          </Card>
          <Card className="lg:col-span-5">
            <CardTitle className="mb-3">Recent assessments</CardTitle>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Last 10 assessments</caption>
                <thead>
                  <tr className="text-left text-xs tracking-wide text-ink-faint uppercase">
                    <th scope="col" className="pb-2 font-semibold">
                      Company
                    </th>
                    <th scope="col" className="pb-2 font-semibold">
                      Date
                    </th>
                    <th scope="col" className="pb-2 font-semibold">
                      Decision
                    </th>
                    <th scope="col" className="pb-2 text-right font-semibold">
                      Risk score
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 10).map((h) => (
                    <tr key={h.date} className="border-t border-line">
                      <td className="py-3 pr-4 font-medium">{h.company || 'Unknown company'}</td>
                      <td className="py-3 pr-4 text-ink-faint">{formatDate(h.date)}</td>
                      <td className="py-3 pr-4 text-ink-soft">
                        {DECISION_LABEL[h.decision] ?? h.decision}
                      </td>
                      <td className="py-3 text-right">
                        <Badge tone={severityTone[h.risk_band]} className="tabular-nums">
                          {h.risk_score} · {h.risk_band}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </FadeIn>
      )}
    </div>
  )
}
