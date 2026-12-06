'use client'

import type { ReactNode } from 'react'
import { PageSkeleton } from '@/components/ui/skeleton'
import { useHydrated } from '@/lib/store/session-context'
import { EmptyState, PageHeader } from './states'

interface SessionGateProps {
  title: string
  subtitle: string
  /** The screen's precondition, e.g. "an assessment exists". */
  ready: boolean
  emptyTitle?: string
  emptyDetail: string
  children: ReactNode
}

/**
 * Three states every session-backed screen needs: loading (saved session not
 * read yet), empty (precondition missing, with a way forward) and ready.
 */
export function SessionGate({
  title,
  subtitle,
  ready,
  emptyTitle,
  emptyDetail,
  children,
}: SessionGateProps) {
  const hydrated = useHydrated()
  if (!hydrated) return <PageSkeleton />
  if (!ready) {
    return (
      <div>
        <PageHeader title={title} subtitle={subtitle} />
        <EmptyState title={emptyTitle} detail={emptyDetail} />
      </div>
    )
  }
  return <>{children}</>
}
