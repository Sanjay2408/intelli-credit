import type { Metadata } from 'next'
import { RecommendationView } from '@/features/recommendation/recommendation-view'

export const metadata: Metadata = { title: 'Recommendation' }

export default function Page() {
  return <RecommendationView />
}
