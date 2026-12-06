import type { Metadata } from 'next'
import { AnalysisView } from '@/features/analysis/analysis-view'

export const metadata: Metadata = { title: 'AI analysis' }

export default function Page() {
  return <AnalysisView />
}
