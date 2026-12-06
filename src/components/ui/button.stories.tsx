import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { Button } from './button'

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Run AI assessment' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const WithIcon: Story = {
  args: {
    children: (
      <>
        Credit decision <ArrowRight aria-hidden />
      </>
    ),
  },
}
export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: (
      <>
        <RefreshCw aria-hidden /> Regenerate
      </>
    ),
  },
}
export const Loading: Story = { args: { loading: true, children: 'Running AI credit assessment…' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Clear session' } }
export const Disabled: Story = { args: { disabled: true } }
