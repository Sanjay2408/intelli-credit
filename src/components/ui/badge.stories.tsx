import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { SeverityBadge } from '@/components/feedback/findings'
import { Badge } from './badge'

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 'PAN AAACM4821K' },
} satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Neutral</Badge>
      <Badge tone="accent">Accent</Badge>
      <Badge tone="low">Low</Badge>
      <Badge tone="medium">Medium</Badge>
      <Badge tone="high">High</Badge>
    </div>
  ),
}
export const Severity: Story = {
  render: () => (
    <div className="flex gap-2">
      <SeverityBadge severity="High" />
      <SeverityBadge severity="Medium" />
      <SeverityBadge severity="Low" />
    </div>
  ),
}
