import type { Metadata } from 'next'
import { CamView } from '@/features/cam/cam-view'

export const metadata: Metadata = { title: 'CAM report' }

export default function Page() {
  return <CamView />
}
