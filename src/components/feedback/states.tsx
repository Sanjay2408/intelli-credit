import Link from 'next/link'
import { AlertCircle, FileSearch, Loader2, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-ink-soft">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

/** Inline progress for a running request. aria-live so screen readers hear it start. */
export function LoadingState({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-3 py-16 text-ink-soft"
    >
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function EmptyState({
  title = 'No documents yet',
  detail,
  cta = 'Start a new assessment',
  href = '/new',
  icon = <FileSearch className="size-6 text-accent" aria-hidden />,
}: {
  title?: string
  detail?: string
  cta?: string
  href?: string
  icon?: ReactNode
}) {
  return (
    <Card className="flex flex-col items-center py-16 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent-soft">
        {icon}
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {detail && <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{detail}</p>}
      <Button asChild className="mt-6">
        <Link href={href}>{cta}</Link>
      </Button>
    </Card>
  )
}

/** Error with an optional retry. role=alert so it is announced immediately. */
export function ErrorBanner({
  message,
  onRetry,
}: {
  message?: string | null
  onRetry?: () => void
}) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mb-6 flex items-start gap-2.5 rounded-xl border border-risk-high-line bg-risk-high-soft px-4 py-3 text-sm text-risk-high"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
        >
          <RotateCcw className="size-3.5" aria-hidden /> Retry
        </button>
      )}
    </div>
  )
}
