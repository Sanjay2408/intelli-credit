'use client'

import { AlertTriangle, CheckCircle2, HelpCircle, ReceiptText, XCircle } from 'lucide-react'
import { FadeIn } from '@/components/feedback/fade-in'
import { FindingsGrid, Stat, VerdictBanner } from '@/components/feedback/findings'
import { SessionGate } from '@/components/feedback/session-gate'
import { ErrorBanner, LoadingState, PageHeader } from '@/components/feedback/states'
import type { Tone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { useGstValidation } from '@/lib/api/hooks'
import type { GstStatus } from '@/lib/api/types'
import { formatCr, formatPct } from '@/lib/format'
import { useSession } from '@/lib/store/session-context'

const STATUS: Record<GstStatus, { label: string; Icon: typeof CheckCircle2; tone: Tone }> = {
  consistent: { label: 'Consistent', Icon: CheckCircle2, tone: 'low' },
  minor_mismatch: { label: 'Minor mismatch', Icon: AlertTriangle, tone: 'medium' },
  major_mismatch: { label: 'Major mismatch', Icon: XCircle, tone: 'high' },
  insufficient_data: { label: 'Insufficient data', Icon: HelpCircle, tone: 'neutral' },
}

export function GstView() {
  const company = useSession((s) => s.company)
  const chunks = useSession((s) => s.chunks)
  const gst = useGstValidation()
  const run = () => gst.mutate({ name: company.name, chunks })
  const result = gst.data
  const s = result ? (STATUS[result.status] ?? STATUS.insufficient_data) : null

  return (
    <SessionGate
      title="GST cross-validation"
      subtitle="GSTR vs bank statement vs books reconciliation"
      ready={chunks.length > 0}
      emptyDetail="Upload GST returns, bank statements and financials to cross-validate turnover."
    >
      <PageHeader
        title="GST cross-validation"
        subtitle="Reconcile GST returns, bank credits and reported revenue"
      >
        <Button onClick={run} loading={gst.isPending}>
          {!gst.isPending && <ReceiptText aria-hidden />}
          {result ? 'Re-validate' : 'Run validation'}
        </Button>
      </PageHeader>
      <ErrorBanner message={gst.error?.message} onRetry={run} />

      {gst.isPending && <LoadingState label="Reconciling GST, bank and book figures…" />}

      {!result && !gst.isPending && !gst.isError && (
        <Card className="py-12 text-center text-ink-soft">
          Compares turnover across GSTR-1/3B, bank credits and the books, and flags gaps above
          normal timing differences.
        </Card>
      )}

      {result && s && !gst.isPending && (
        <FadeIn className="space-y-6">
          <VerdictBanner
            tone={s.tone}
            icon={<s.Icon aria-hidden />}
            title={s.label}
            detail={
              result.variance_pct != null
                ? `Turnover variance: ${formatPct(result.variance_pct)}`
                : undefined
            }
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="GST turnover" value={formatCr(result.gst_turnover_cr)} />
            <Stat label="Bank credits" value={formatCr(result.bank_credits_cr)} />
            <Stat label="Books revenue" value={formatCr(result.books_revenue_cr)} />
          </div>
          <FindingsGrid title="Findings" items={result.findings ?? []} />
          {result.recommendation && (
            <Card>
              <CardTitle className="mb-2">Recommendation</CardTitle>
              <p className="text-[15px] leading-relaxed text-ink-soft">{result.recommendation}</p>
            </Card>
          )}
        </FadeIn>
      )}
    </SessionGate>
  )
}
