import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export const toneStyles = {
  neutral: 'border-line bg-ink/5 text-ink-soft',
  accent: 'border-transparent bg-accent-soft text-accent',
  low: 'border-risk-low-line bg-risk-low-soft text-risk-low',
  medium: 'border-risk-medium-line bg-risk-medium-soft text-risk-medium',
  high: 'border-risk-high-line bg-risk-high-soft text-risk-high',
} as const

export type Tone = keyof typeof toneStyles

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase [&_svg]:size-3',
  { variants: { tone: toneStyles }, defaultVariants: { tone: 'neutral' } },
)

export function Badge({
  className,
  tone,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}
