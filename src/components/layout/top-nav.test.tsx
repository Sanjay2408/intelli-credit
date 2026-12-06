import { screen } from '@testing-library/react'
import { sampleAssessment, sampleChunks } from '@/mocks/fixtures'
import { renderWithProviders } from '@/test/render'
import { TopNav } from './top-nav'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), usePathname: () => '/analysis' }))

const session = {
  company: { name: 'Meridian Polymers Ltd', sector: 'Chemicals', loanCr: '50' },
  chunks: sampleChunks,
  documents: [
    { filename: 'a.pdf', doc_type_label: 'Annual Report', num_chunks: 2, company_name: '' },
  ],
  assessment: sampleAssessment,
  history: [
    {
      company: 'Old',
      risk_score: 20,
      risk_band: 'Low' as const,
      decision: 'approved' as const,
      date: '',
    },
  ],
}

describe('TopNav reset', () => {
  it('asks for confirmation; cancel keeps the session', async () => {
    const { user, store } = renderWithProviders(<TopNav />, session)
    expect(screen.getByText('1 doc')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /reset/i }))
    expect(screen.getByRole('alertdialog', { name: /clear this session/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(store.getState().chunks).toHaveLength(2)
    expect(push).not.toHaveBeenCalled()
  })

  it('confirming clears the session, keeps history and goes to /new', async () => {
    const { user, store } = renderWithProviders(<TopNav />, session)
    await user.click(screen.getByRole('button', { name: /reset/i }))
    await user.click(screen.getByRole('button', { name: 'Clear session' }))

    const s = store.getState()
    expect(s.chunks).toEqual([])
    expect(s.assessment).toBeNull()
    expect(s.history).toHaveLength(1)
    expect(push).toHaveBeenCalledWith('/new')
  })

  it('opens the mobile navigation as a labelled dialog', async () => {
    const { user } = renderWithProviders(<TopNav />)
    await user.click(screen.getByRole('button', { name: /open navigation/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'AI analysis' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
