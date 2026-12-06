import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Field, Input, Textarea } from './field'

const meta = { title: 'UI/Field', component: Field } satisfies Meta<typeof Field>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    label: 'Company name *',
    children: (p) => <Input {...p} placeholder="e.g. Meridian Industries Ltd" />,
  },
}
export const WithHint: Story = {
  args: {
    label: 'Requested loan (₹ Cr)',
    hint: 'Amount in crore',
    children: (p) => <Input {...p} inputMode="decimal" />,
  },
}
export const WithError: Story = {
  args: {
    label: 'GSTIN',
    error: 'GSTIN is 15 characters, e.g. 27AAACM1234F1Z5.',
    children: (p) => <Input {...p} defaultValue="27AAACM12" className="font-mono uppercase" />,
  },
}
export const Multiline: Story = {
  args: {
    label: 'Primary due-diligence notes',
    children: (p) => <Textarea {...p} placeholder="Site visit observations…" />,
  },
}
