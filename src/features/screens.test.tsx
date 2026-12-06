import { screen, waitFor } from '@testing-library/react'
import * as api from '@/lib/api/endpoints'
import { ApiError } from '@/lib/api/client'
import {
  sampleAnswer,
  sampleAssessment,
  sampleCam,
  sampleChunks,
  sampleGst,
  sampleResearch,
  sampleSwot,
} from '@/mocks/fixtures'
import { renderWithProviders } from '@/test/render'
import { AnalysisView } from './analysis/analysis-view'
import { CamView } from './cam/cam-view'
import { DashboardView } from './dashboard/dashboard-view'
import { DocQueryView } from './doc-query/doc-query-view'
import { GstView } from './gst/gst-view'
import { RecommendationView } from './recommendation/recommendation-view'
import { ResearchView } from './research/research-view'
import { SwotView } from './swot/swot-view'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => '/' }))
vi.mock('@/lib/api/endpoints')
const mocked = vi.mocked(api)
const company = { name: 'Meridian Polymers Ltd', sector: 'Chemicals', loanCr: '50' }

beforeEach(() => vi.resetAllMocks())

describe('empty states point the user to the next step', () => {
  it.each([
    ['analysis', AnalysisView],
    ['recommendation', RecommendationView],
    ['CAM', CamView],
  ])('%s without an assessment', (_name, View) => {
    renderWithProviders(<View />)
    expect(screen.getByText('No assessment yet')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /start a new assessment/i })).toHaveAttribute(
      'href',
      '/new',
    )
  })

  it('dashboard without history', () => {
    renderWithProviders(<DashboardView />)
    expect(screen.getByText('No assessments yet')).toBeInTheDocument()
  })
})

describe('data screens render the numbers exactly', () => {
  it('analysis shows formatted KPIs and alerts', () => {
    renderWithProviders(<AnalysisView />, { assessment: sampleAssessment, company })
    expect(screen.getByText('₹412.6 Cr')).toBeInTheDocument()
    expect(screen.getByText('1.62x')).toBeInTheDocument()
    expect(screen.getByText('7.61%')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Customer concentration' })).toBeInTheDocument()
  })

  it('recommendation shows decision, terms and weighted bars', () => {
    renderWithProviders(<RecommendationView />, { assessment: sampleAssessment, company })
    expect(screen.getByText('Conditional approval')).toBeInTheDocument()
    expect(screen.getByText('₹45 Cr')).toBeInTheDocument()
    expect(screen.getByText('10.25%')).toBeInTheDocument()
    expect(screen.getByText('60 months')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Repayment' })).toHaveAttribute(
      'aria-valuenow',
      '81',
    )
  })
})

describe('CAM report', () => {
  it('generates sections and stores them on the assessment', async () => {
    mocked.generateCam.mockResolvedValue({ sections: sampleCam })
    const { user, store } = renderWithProviders(<CamView />, {
      assessment: sampleAssessment,
      company,
      chunks: sampleChunks,
    })
    await user.click(screen.getByRole('button', { name: /generate cam/i }))
    expect(await screen.findByRole('button', { name: '1. Applicant Details' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByText('To be verified')).toHaveClass('italic')
    expect(store.getState().assessment?.cam_sections).toHaveLength(4)
  })

  it('shows the error and keeps the screen usable', async () => {
    mocked.generateCam.mockRejectedValue(new ApiError('Request failed (500)', 500))
    const { user } = renderWithProviders(<CamView />, { assessment: sampleAssessment, company })
    await user.click(screen.getByRole('button', { name: /generate cam/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Request failed (500)')
    expect(screen.getByRole('button', { name: /generate cam/i })).toBeEnabled()
  })
})

describe('GST validation', () => {
  it('shows a loading state, then the verdict and figures', async () => {
    let resolve!: (v: typeof sampleGst) => void
    mocked.validateGst.mockReturnValue(new Promise((r) => (resolve = r)))
    const { user } = renderWithProviders(<GstView />, { chunks: sampleChunks, company })

    await user.click(screen.getByRole('button', { name: /run validation/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/reconciling/i)
    resolve(sampleGst)

    expect(await screen.findByText('Minor mismatch')).toBeInTheDocument()
    expect(screen.getByText('Turnover variance: 1.62%')).toBeInTheDocument()
    expect(screen.getByText('₹398.2 Cr')).toBeInTheDocument()
    await waitFor(() =>
      expect(mocked.validateGst).toHaveBeenCalledWith(sampleChunks, 'Meridian Polymers Ltd'),
    )
  })
})

describe('SWOT', () => {
  it('renders four labelled quadrants and an explicit "none" for empty ones', async () => {
    mocked.runSwot.mockResolvedValue({ ...sampleSwot, threats: [] })
    const { user } = renderWithProviders(<SwotView />, { chunks: sampleChunks, company })
    await user.click(screen.getByRole('button', { name: /generate swot/i }))
    expect(await screen.findByRole('region', { name: 'Strengths' })).toHaveTextContent('DSCR 1.62x')
    expect(screen.getByRole('region', { name: 'Threats' })).toHaveTextContent('None identified.')
  })
})

describe('Research', () => {
  it('runs a custom search even without an assessment', async () => {
    mocked.runResearch.mockResolvedValue(sampleResearch)
    const { user } = renderWithProviders(<ResearchView />)
    expect(screen.getByRole('button', { name: /research company/i })).toBeDisabled()
    await user.type(screen.getByLabelText(/custom web search/i), 'RBI NBFC penalties{Enter}')
    expect(await screen.findByText('Executive summary')).toBeInTheDocument()
    expect(mocked.runResearch).toHaveBeenCalledWith('', '', 'RBI NBFC penalties')
  })

  it('says so when nothing comes back', async () => {
    mocked.runResearch.mockResolvedValue({})
    const { user } = renderWithProviders(<ResearchView />, { company })
    await user.click(screen.getByRole('button', { name: /research meridian/i }))
    expect(await screen.findByText(/no public information came back/i)).toBeInTheDocument()
  })
})

describe('Document Q&A', () => {
  it('asks a suggested question and shows the answer with its evidence', async () => {
    mocked.queryDocuments.mockResolvedValue(sampleAnswer)
    const { user } = renderWithProviders(<DocQueryView />, { chunks: sampleChunks })
    await user.click(screen.getByRole('button', { name: /total revenue/i }))
    expect(await screen.findByText(/412.6 Cr, up from/)).toBeInTheDocument()
    expect(screen.getByText('Evidence (1 sources)')).toBeInTheDocument()
    expect(screen.getByLabelText(/ask a question/i)).toHaveValue('')
  })

  it('keeps the question and offers a retry when the answer fails', async () => {
    mocked.queryDocuments
      .mockRejectedValueOnce(
        new ApiError('Cannot reach the server. Check your connection and try again.'),
      )
      .mockResolvedValueOnce(sampleAnswer)
    const { user } = renderWithProviders(<DocQueryView />, { chunks: sampleChunks })
    await user.type(screen.getByLabelText(/ask a question/i), 'What was FY24 revenue?{Enter}')
    await user.click(await screen.findByRole('button', { name: /retry/i }))
    expect(await screen.findByText(/412.6 Cr, up from/)).toBeInTheDocument()
    expect(mocked.queryDocuments).toHaveBeenLastCalledWith('What was FY24 revenue?', sampleChunks)
  })
})
