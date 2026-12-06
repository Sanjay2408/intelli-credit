import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { sampleVerification } from '@/mocks/fixtures'
import { UploadPanel } from './upload-panel'
import { VerificationCard } from './verification-card'

const meta = { title: 'New assessment/Parts' } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const docs = [
  {
    filename: 'Meridian_AR_FY24.pdf',
    doc_type_label: 'Annual Report',
    num_chunks: 38,
    company_name: '',
  },
]

export const UploadEmpty: Story = {
  render: () => <UploadPanel documents={[]} status={null} onFiles={() => {}} onRemove={() => {}} />,
}
export const Uploading: Story = {
  render: () => (
    <UploadPanel
      documents={docs}
      status="Reading GSTR_FY24.xlsx in your browser (6.2 MB)…"
      onFiles={() => {}}
      onRemove={() => {}}
    />
  ),
}
export const UploadError: Story = {
  render: () => (
    <UploadPanel
      documents={[]}
      status={null}
      error="Upload at least one document."
      onFiles={() => {}}
      onRemove={() => {}}
    />
  ),
}
export const Verifying: Story = {
  render: () => (
    <VerificationCard
      pans={['AAACM4821K']}
      gstins={[]}
      verification={null}
      verifying
      onVerify={() => {}}
    />
  ),
}
export const Verified: Story = {
  render: () => (
    <VerificationCard
      pans={['AAACM4821K']}
      gstins={['27AAACM4821K1Z3']}
      verification={sampleVerification}
      verifying={false}
      onVerify={() => {}}
    />
  ),
}
