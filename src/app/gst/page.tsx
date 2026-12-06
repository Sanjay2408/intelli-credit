import type { Metadata } from 'next'
import { GstView } from '@/features/gst/gst-view'

export const metadata: Metadata = { title: 'GST validation' }

export default function Page() {
  return <GstView />
}
