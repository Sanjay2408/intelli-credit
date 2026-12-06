import type { Metadata } from 'next'
import { DocQueryView } from '@/features/doc-query/doc-query-view'

export const metadata: Metadata = { title: 'Document Q&A' }

export default function Page() {
  return <DocQueryView />
}
