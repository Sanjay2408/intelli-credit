import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { bandForScore } from '@/lib/risk'
import { RiskGauge } from './risk-gauge'

const meta = {
  title: 'Charts/RiskGauge',
  component: RiskGauge,
  args: { score: 38, band: 'Medium' },
  argTypes: { score: { control: { type: 'range', min: 0, max: 100 } } },
  render: (args) => <RiskGauge score={args.score} band={bandForScore(args.score)} />,
} satisfies Meta<typeof RiskGauge>

export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}
export const Low: Story = { args: { score: 12 } }
export const High: Story = { args: { score: 82 } }
export const OutOfRange: Story = { args: { score: 140 } }
