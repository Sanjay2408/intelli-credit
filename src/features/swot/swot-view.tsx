'use client'

import { Grid2x2, Lightbulb, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react'
import { FadeIn } from '@/components/feedback/fade-in'
import { SessionGate } from '@/components/feedback/session-gate'
import { ErrorBanner, LoadingState, PageHeader } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useSwot } from '@/lib/api/hooks'
import type { Swot } from '@/lib/api/types'
import { cn } from '@/lib/cn'
import { useSession } from '@/lib/store/session-context'

const QUADRANTS: {
  key: keyof Omit<Swot, 'summary'>
  label: string
  Icon: typeof TrendingUp
  cls: string
  dot: string
}[] = [
  {
    key: 'strengths',
    label: 'Strengths',
    Icon: TrendingUp,
    cls: 'border-risk-low-line bg-risk-low-soft text-risk-low',
    dot: 'bg-risk-low',
  },
  {
    key: 'weaknesses',
    label: 'Weaknesses',
    Icon: TrendingDown,
    cls: 'border-risk-high-line bg-risk-high-soft text-risk-high',
    dot: 'bg-risk-high',
  },
  {
    key: 'opportunities',
    label: 'Opportunities',
    Icon: Lightbulb,
    cls: 'border-transparent bg-accent-soft text-accent',
    dot: 'bg-accent',
  },
  {
    key: 'threats',
    label: 'Threats',
    Icon: ShieldAlert,
    cls: 'border-risk-medium-line bg-risk-medium-soft text-risk-medium',
    dot: 'bg-risk-medium',
  },
]

export function SwotView() {
  const company = useSession((s) => s.company)
  const chunks = useSession((s) => s.chunks)
  const swot = useSwot()
  const run = () =>
    swot.mutate({ name: company.name || 'the company', sector: company.sector, chunks })

  return (
    <SessionGate
      title="SWOT analysis"
      subtitle="AI-generated, grounded in your documents"
      ready={chunks.length > 0}
      emptyDetail="Upload documents in a new assessment to generate a SWOT analysis."
    >
      <PageHeader
        title="SWOT analysis"
        subtitle={`Sector-aware SWOT for ${company.name || 'your company'}`}
      >
        <Button onClick={run} loading={swot.isPending}>
          {!swot.isPending && <Grid2x2 aria-hidden />}
          {swot.data ? 'Regenerate' : 'Generate SWOT'}
        </Button>
      </PageHeader>
      <ErrorBanner message={swot.error?.message} onRetry={run} />

      {swot.isPending && (
        <LoadingState label="Analysing strengths, weaknesses, opportunities and threats…" />
      )}

      {!swot.data && !swot.isPending && !swot.isError && (
        <Card className="py-12 text-center text-ink-soft">
          Generate a SWOT from the {chunks.length} indexed document sections.
        </Card>
      )}

      {swot.data && !swot.isPending && (
        <FadeIn>
          {swot.data.summary && (
            <Card className="mb-4">
              <p className="text-[15px] leading-relaxed text-ink-soft">{swot.data.summary}</p>
            </Card>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {QUADRANTS.map(({ key, label, Icon, cls, dot }) => (
              <section key={key} aria-label={label} className={cn('rounded-card border p-6', cls)}>
                <h2 className="mb-3 flex items-center gap-2 font-semibold">
                  <Icon className="size-4" aria-hidden /> {label}
                </h2>
                <ul className="space-y-2.5">
                  {(swot.data?.[key] ?? []).map((item, i) => (
                    <li key={i} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                      <span
                        aria-hidden
                        className={cn('mt-[7px] size-1.5 shrink-0 rounded-full', dot)}
                      />
                      {item}
                    </li>
                  ))}
                  {(swot.data?.[key] ?? []).length === 0 && (
                    <li className="text-sm text-ink-faint">None identified.</li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        </FadeIn>
      )}
    </SessionGate>
  )
}
