import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Card } from '@/components/ui/card'
import { sampleCam } from '@/mocks/fixtures'
import { CamSectionBody } from './cam-view'

const meta = {
  title: 'CAM/SectionBody',
  component: CamSectionBody,
  decorators: [(Story) => <Card>{Story()}</Card>],
} satisfies Meta<typeof CamSectionBody>

export default meta
type Story = StoryObj<typeof meta>

export const Fields: Story = { args: { section: sampleCam[0]! } }
export const Risks: Story = { args: { section: sampleCam[1]! } }
export const Prose: Story = { args: { section: sampleCam[2]! } }
export const List: Story = { args: { section: sampleCam[3]! } }
