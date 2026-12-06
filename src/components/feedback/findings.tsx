import { AlertCircle, AlertTriangle, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, type Tone } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { Severity } from '@/lib/api/types'

export const severityTone: Record<Severity, Tone> = { High: 'high', Medium: 'medium', Low: 'low' }

const ICON = { High: AlertTriangle, Medium: AlertCircle, Low: Info } as const

export function SeverityBadge({ severity }: { severity: Severity }) {
  const Icon = ICON[severity] ?? Info
  return (
    <Badge tone={severityTone[severity] ?? 'neutral'}>
      <Icon aria-hidden /> {severity}
    </Badge>
  )
}

export function AlertCard({
  severity,
  title,
  detail,
}: {
  severity: Severity
  title: string
  detail: string
}) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <div className="pt-0.5">
        <SeverityBadge severity={severity} />
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-0.5 text-sm text-ink-soft">{detail}</p>
      </div>
    </Card>
  )
}

export function FindingsGrid({
  title,
  items,
}: {
  title: string
  items: { severity: Severity; title: string; detail: string }[]
}) {
  if (items.length === 0) return null
  return (
    <section aria-label={title}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((f, i) => (
          <AlertCard key={`${f.title}-${i}`} {...f} />
        ))}
      </div>
    </section>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs font-semibold tracking-wide text-ink-faint uppercase">{label}</div>
      <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-faint">{hint}</div>}
    </Card>
  )
}

/** Big status banner used for the credit decision and the GST verdict. */
export function VerdictBanner({
  tone,
  icon,
  title,
  detail,
}: {
  tone: Tone
  icon: ReactNode
  title: string
  detail?: string
}) {
  const styles: Record<Tone, string> = {
    neutral: 'border-line bg-ink/5 text-ink-soft',
    accent: 'border-transparent bg-accent-soft text-accent',
    low: 'border-risk-low-line bg-risk-low-soft text-risk-low',
    medium: 'border-risk-medium-line bg-risk-medium-soft text-risk-medium',
    high: 'border-risk-high-line bg-risk-high-soft text-risk-high',
  }
  return (
    <div className={`mb-6 flex items-center gap-4 rounded-card border p-6 ${styles[tone]}`}>
      <span className="[&_svg]:size-8">{icon}</span>
      <div>
        <div className="text-xl font-semibold">{title}</div>
        {detail && <div className="text-sm">{detail}</div>}
      </div>
    </div>
  )
}
