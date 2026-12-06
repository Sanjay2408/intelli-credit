'use client'

import { AlertTriangle, ArrowRight, BadgeCheck, ListChecks, XCircle } from 'lucide-react'
import Link from 'next/link'
import { ScoreRadar } from '@/components/charts'
import { FadeIn } from '@/components/feedback/fade-in'
import { Stat, VerdictBanner } from '@/components/feedback/findings'
import { SessionGate } from '@/components/feedback/session-gate'
import { PageHeader } from '@/components/feedback/states'
import type { Tone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import type { Decision } from '@/lib/api/types'
import { formatCr, formatMonths, formatPct } from '@/lib/format'
import { clampScore, DECISION_LABEL, SCORE_DIMENSIONS } from '@/lib/risk'
import { useSession } from '@/lib/store/session-context'

const DECISION_UI: Record<Decision, { tone: Tone; Icon: typeof BadgeCheck }> = {
  approved: { tone: 'low', Icon: BadgeCheck },
  conditional: { tone: 'medium', Icon: AlertTriangle },
  rejected: { tone: 'high', Icon: XCircle },
}

export function RecommendationView() {
  const assessment = useSession((s) => s.assessment)
  const company = useSession((s) => s.company)

  return (
    <SessionGate
      title="Credit recommendation"
      subtitle="Explainable AI credit decision"
      ready={assessment !== null}
      emptyTitle="No assessment yet"
      emptyDetail="Run a credit assessment to see the recommendation."
    >
      {assessment &&
        (() => {
          const ui = DECISION_UI[assessment.decision] ?? DECISION_UI.conditional
          const breakdown = assessment.score_breakdown ?? {}
          const dims = SCORE_DIMENSIONS.map((d) => ({
            ...d,
            score: clampScore(breakdown[d.key] ?? 0),
          }))
          return (
            <div>
              <PageHeader
                title="Credit recommendation"
                subtitle={`Final decision for ${company.name}`}
              >
                <Button asChild>
                  <Link href="/cam">
                    Generate CAM <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </PageHeader>

              <VerdictBanner
                tone={ui.tone}
                icon={<ui.Icon aria-hidden />}
                title={DECISION_LABEL[assessment.decision] ?? assessment.decision}
                detail={`Composite risk score ${assessment.risk_score}/100 · ${assessment.risk_band} risk`}
              />

              <FadeIn className="mb-6 grid gap-4 sm:grid-cols-3">
                <Stat label="Recommended loan" value={formatCr(assessment.recommended_loan_cr)} />
                <Stat label="Interest rate" value={formatPct(assessment.interest_rate_pct)} />
                <Stat label="Tenor" value={formatMonths(assessment.tenor_months)} />
              </FadeIn>

              <FadeIn delay={0.05} className="mb-6 grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardTitle className="mb-2">Score breakdown</CardTitle>
                  <ScoreRadar data={dims.map((d) => ({ dim: d.label, score: d.score }))} />
                </Card>
                <Card>
                  <CardTitle className="mb-4">Weighted dimensions</CardTitle>
                  <ul className="space-y-4">
                    {dims.map((d) => (
                      <li key={d.key}>
                        <div className="mb-1.5 flex justify-between text-sm">
                          <span className="font-medium">
                            {d.label}{' '}
                            <span className="text-xs text-ink-faint">({d.weight * 100}%)</span>
                          </span>
                          <span className="font-semibold tabular-nums">{d.score}</span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label={d.label}
                          aria-valuenow={d.score}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="h-2 overflow-hidden rounded-full bg-ink/[0.06]"
                        >
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${d.score}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              </FadeIn>

              {assessment.reasoning && (
                <Card className="mb-6">
                  <CardTitle className="mb-3">AI reasoning</CardTitle>
                  <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink-soft">
                    {assessment.reasoning}
                  </p>
                </Card>
              )}

              {(assessment.conditions ?? []).length > 0 && (
                <Card>
                  <CardTitle className="mb-3 flex items-center gap-2">
                    <ListChecks className="size-4" aria-hidden /> Loan conditions and covenants
                  </CardTitle>
                  <ol className="space-y-2.5">
                    {(assessment.conditions ?? []).map((c, i) => (
                      <li key={i} className="flex gap-3 text-sm text-ink-soft">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                          {i + 1}
                        </span>
                        {c}
                      </li>
                    ))}
                  </ol>
                </Card>
              )}
            </div>
          )
        })()}
    </SessionGate>
  )
}
