import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { CheckCircle2 } from 'lucide-react'
import { sampleAssessment } from '@/mocks/fixtures'
import { AlertCard, FindingsGrid, Stat, VerdictBanner } from './findings'
import { EmptyState, ErrorBanner, LoadingState } from './states'

const meta = { title: 'Feedback/States' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Loading: Story = {
  render: () => <LoadingState label="Reconciling GST, bank and book figures…" />,
}
export const Empty: Story = {
  render: () => (
    <EmptyState
      title="No assessment yet"
      detail="Run a credit assessment to see the AI risk analysis."
    />
  ),
}
export const Error: Story = {
  render: () => (
    <ErrorBanner
      message="The analysis took too long. Try again, or with fewer documents."
      onRetry={() => {}}
    />
  ),
}
export const Alert: Story = {
  render: () => (
    <AlertCard
      severity="High"
      title="Wilful defaulter listing"
      detail="Promoter listed by a PSU bank in 2025."
    />
  ),
}
export const Findings: Story = {
  render: () => <FindingsGrid title="Risk alerts" items={sampleAssessment.risk_alerts ?? []} />,
}
export const Stats: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-4">
      <Stat label="Recommended loan" value="₹45 Cr" />
      <Stat label="Interest rate" value="10.25%" />
      <Stat label="Tenor" value="60 months" hint="Monthly EMI" />
    </div>
  ),
}
export const Verdict: Story = {
  render: () => (
    <VerdictBanner
      tone="low"
      icon={<CheckCircle2 />}
      title="Consistent"
      detail="Turnover variance: 0.8%"
    />
  ),
}
