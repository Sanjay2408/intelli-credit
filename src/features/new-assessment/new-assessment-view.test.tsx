import { screen, waitFor, within } from '@testing-library/react'
import * as api from '@/lib/api/endpoints'
import { ApiError } from '@/lib/api/client'
import {
  sampleAssessment,
  sampleChunks,
  sampleDocument,
  sampleVerification,
} from '@/mocks/fixtures'
import { renderWithProviders } from '@/test/render'
import { NewAssessmentView } from './new-assessment-view'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), usePathname: () => '/new' }))
vi.mock('@/lib/api/endpoints')

const mocked = vi.mocked(api)

const uploaded = {
  chunks: sampleChunks,
  documents: [
    {
      filename: sampleDocument.filename,
      doc_type_label: 'Annual Report',
      num_chunks: 2,
      company_name: '',
    },
  ],
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('New assessment: the critical credit flow', () => {
  it('blocks submission and explains every problem when the form is empty', async () => {
    const { user } = renderWithProviders(<NewAssessmentView />)
    await user.click(screen.getByRole('button', { name: /run ai assessment/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/fix the highlighted fields/i)
    expect(screen.getByLabelText(/company name/i)).toHaveAccessibleDescription(
      /enter the company name/i,
    )
    expect(screen.getByText(/upload at least one document/i)).toBeInTheDocument()
    expect(mocked.runAssessment).not.toHaveBeenCalled()
  })

  it('clears a field error as soon as auto-fill supplies the value', async () => {
    mocked.extractForm.mockResolvedValue({ company_name: 'Meridian Polymers Ltd' })
    const { user } = renderWithProviders(<NewAssessmentView />, uploaded)
    await user.click(screen.getByRole('button', { name: /run ai assessment/i }))
    expect(screen.getByLabelText(/company name/i)).toHaveAttribute('aria-invalid', 'true')

    await user.click(screen.getByRole('button', { name: /auto-fill/i }))
    await waitFor(() =>
      expect(screen.getByLabelText(/company name/i)).toHaveValue('Meridian Polymers Ltd'),
    )
    expect(screen.getByLabelText(/company name/i)).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('uploads a file, auto-fills the name and runs identity verification', async () => {
    mocked.processDocument.mockResolvedValue(sampleDocument)
    mocked.verifyIdentity.mockResolvedValue(sampleVerification)
    const { user, store } = renderWithProviders(<NewAssessmentView />)

    const file = new File(['%PDF'], 'Meridian_AR_FY24.pdf', { type: 'application/pdf' })
    await user.upload(screen.getByLabelText(/upload financial documents/i), file)

    expect(await screen.findByText('Meridian_AR_FY24.pdf')).toBeInTheDocument()
    expect(screen.getByLabelText(/company name/i)).toHaveValue('Meridian Polymers Ltd')
    expect(store.getState().chunks).toHaveLength(2)
    await waitFor(() =>
      expect(mocked.verifyIdentity).toHaveBeenCalledWith(
        'Meridian Polymers Ltd',
        'AAACM4821K',
        '27AAACM4821K1Z3',
      ),
    )
    expect(await screen.findByText(/verification clear/i)).toBeInTheDocument()
  })

  it('reports a failed file without losing the ones that worked', async () => {
    mocked.processDocument
      .mockResolvedValueOnce(sampleDocument)
      .mockRejectedValueOnce(new ApiError('No text could be extracted from blank.pdf.', 422))
    mocked.verifyIdentity.mockResolvedValue(sampleVerification)
    const { user } = renderWithProviders(<NewAssessmentView />)

    await user.upload(screen.getByLabelText(/upload financial documents/i), [
      new File(['a'], 'Meridian_AR_FY24.pdf'),
      new File(['b'], 'blank.pdf'),
    ])

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'blank.pdf: No text could be extracted',
    )
    expect(screen.getByText('Meridian_AR_FY24.pdf')).toBeInTheDocument()
  })

  it('submits the assessment, saves it to history and opens the analysis', async () => {
    mocked.runAssessment.mockResolvedValue(sampleAssessment)
    const { user, store } = renderWithProviders(<NewAssessmentView />, uploaded)

    await user.type(screen.getByLabelText(/company name/i), 'Meridian Polymers Ltd')
    await user.type(screen.getByLabelText(/requested loan/i), '50')
    await user.type(screen.getByLabelText(/net profit/i), '-2.5')
    await user.click(screen.getByRole('button', { name: /run ai assessment/i }))

    await waitFor(() => expect(push).toHaveBeenCalledWith('/analysis'))
    expect(mocked.runAssessment).toHaveBeenCalledWith(
      expect.objectContaining({
        company_name: 'Meridian Polymers Ltd',
        requested_loan_cr: 50,
        net_profit_cr: -2.5,
        annual_revenue_cr: null,
        chunks: sampleChunks,
      }),
    )
    const state = store.getState()
    expect(state.assessment?.risk_score).toBe(38)
    expect(state.history[0]).toMatchObject({
      company: 'Meridian Polymers Ltd',
      decision: 'conditional',
    })
  })

  it('shows the server error with a working retry', async () => {
    mocked.runAssessment
      .mockRejectedValueOnce(
        new ApiError('The analysis took too long. Try again, or with fewer documents.', 504),
      )
      .mockResolvedValueOnce(sampleAssessment)
    const { user } = renderWithProviders(<NewAssessmentView />, {
      ...uploaded,
      company: { name: 'Meridian', sector: '', loanCr: '' },
    })

    await user.click(screen.getByRole('button', { name: /run ai assessment/i }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/took too long/i)

    await user.click(within(alert).getByRole('button', { name: /retry/i }))
    await waitFor(() => expect(push).toHaveBeenCalledWith('/analysis'))
    expect(mocked.runAssessment).toHaveBeenCalledTimes(2)
  })

  it('removes a document from the session', async () => {
    const { user, store } = renderWithProviders(<NewAssessmentView />, uploaded)
    await user.click(screen.getByRole('button', { name: /remove meridian_ar_fy24.pdf/i }))
    expect(store.getState().documents).toEqual([])
    expect(store.getState().chunks).toEqual([])
  })
})
