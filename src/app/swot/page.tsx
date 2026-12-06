import type { Metadata } from 'next'
import { SwotView } from '@/features/swot/swot-view'

export const metadata: Metadata = { title: 'SWOT' }

export default function Page() {
  return <SwotView />
}
