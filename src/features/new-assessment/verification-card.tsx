'use client'

import { CheckCircle2, Fingerprint, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { SeverityBadge } from '@/components/feedback/findings'
import { LoadingState } from '@/components/feedback/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import type { Verdict, Verification } from '@/lib/api/types'
import { cn } from '@/lib/cn'

const VERDICT: Record<Verdict, { Icon: typeof ShieldCheck; cls: string; label: string }> = {
  clear: {
    Icon: ShieldCheck,
    cls: 'border-risk-low-line bg-risk-low-soft text-risk-low',
    label: 'Verification clear',
  },
  caution: {
    Icon: ShieldAlert,
    cls: 'border-risk-medium-line bg-risk-medium-soft text-risk-medium',
    label: 'Caution advised',
  },
  red_flag: {
    Icon: ShieldAlert,
    cls: 'border-risk-high-line bg-risk-high-soft text-risk-high',
    label: 'Red flags found',
  },
  inconclusive: {
    Icon: ShieldQuestion,
    cls: 'border-line bg-ink/5 text-ink-soft',
    label: 'Inconclusive',
  },
}

interface Props {
  pans: string[]
  gstins: string[]
  verification: Verification | null
  verifying: boolean
  onVerify: () => void
}

export function VerificationCard({ pans, gstins, verification, verifying, onVerify }: Props) {
  const web = verification?.web_verification
  const v = VERDICT[web?.verdict ?? 'inconclusive'] ?? VERDICT.inconclusive

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2">
          <Fingerprint className="size-4" aria-hidden /> Identity verification
        </CardTitle>
        <Button variant="secondary" size="sm" onClick={onVerify} loading={verifying}>
          {!verifying && <ShieldCheck aria-hidden />}
          {verification ? 'Re-verify' : 'Verify externally'}
        </Button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {pans.map((p) => (
          <Badge key={p} tone="accent" className="font-mono normal-case">
            PAN {p}
          </Badge>
        ))}
        {gstins.map((g) => (
          <Badge key={g} className="font-mono normal-case">
            GSTIN {g}
          </Badge>
        ))}
        {pans.length + gstins.length === 0 && (
          <span className="text-xs text-ink-faint">
            No PAN or GSTIN found in the documents yet.
          </span>
        )}
      </div>

      {verifying && (
        <LoadingState label="Checking MCA records, defaulter lists and public sources…" />
      )}

      {verification && !verifying && (
        <div className="space-y-3">
          <ul className="space-y-2">
            {verification.structural_checks.map((c) => (
              <li key={c.check + c.value} className="flex items-start gap-2 text-sm">
                {c.result === 'valid' ? (
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-risk-low"
                    aria-label="Valid"
                  />
                ) : (
                  <ShieldAlert
                    className="mt-0.5 size-4 shrink-0 text-risk-high"
                    aria-label="Invalid"
                  />
                )}
                <span>
                  <b>{c.check}</b> ({c.value}): {c.detail}
                </span>
              </li>
            ))}
          </ul>
          {web && (
            <div className={cn('rounded-xl border p-4', v.cls)}>
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
                <v.Icon className="size-4" aria-hidden /> {v.label}
              </div>
              <p className="text-sm">{web.summary}</p>
              {web.findings.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {web.findings.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <SeverityBadge severity={f.severity} />
                      <span>
                        <b>{f.title}</b>: {f.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <p className="text-[11px] text-ink-faint">{verification.disclaimer}</p>
        </div>
      )}
    </Card>
  )
}
