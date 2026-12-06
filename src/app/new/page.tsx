import type { Metadata } from 'next'
import { NewAssessmentView } from '@/features/new-assessment/new-assessment-view'

export const metadata: Metadata = { title: 'New assessment' }

export default function Page() {
  return <NewAssessmentView />
}
