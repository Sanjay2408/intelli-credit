import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RiskGauge } from '@/components/charts/risk-gauge'
import { AlertCard } from '@/components/feedback/findings'
import { ErrorBanner } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/field'

describe('Button', () => {
  it('is disabled and announced as busy while loading', () => {
    render(<Button loading>Save</Button>)
    const btn = screen.getByRole('button', { name: 'Save' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
  })

  it('renders its child element with asChild', () => {
    render(
      <Button asChild>
        <a href="/new">Start</a>
      </Button>,
    )
    expect(screen.getByRole('link', { name: 'Start' })).toHaveClass('rounded-full')
  })
})

describe('Field', () => {
  it('links label, control and error for screen readers', () => {
    render(
      <Field label="GSTIN" error="Invalid GSTIN">
        {(p) => <Input {...p} />}
      </Field>,
    )
    const input = screen.getByLabelText('GSTIN')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Invalid GSTIN')
  })
})

describe('RiskGauge', () => {
  it('describes the score in its accessible name and clamps out-of-range input', () => {
    render(<RiskGauge score={130} band="High" />)
    expect(
      screen.getByRole('figure', { name: 'Risk score 100 out of 100, High risk' }),
    ).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
  })

  it('points the needle at the middle for a score of 50', () => {
    render(<RiskGauge score={50} band="Medium" />)
    const needle = screen.getByTestId('gauge-needle')
    expect(Number(needle.getAttribute('x2'))).toBeCloseTo(110)
  })
})

describe('feedback', () => {
  it('ErrorBanner is an alert and calls retry', async () => {
    const onRetry = vi.fn()
    render(<ErrorBanner message="Cannot reach the server." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach the server.')
    await userEvent.click(screen.getByRole('button', { name: /retry/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('ErrorBanner renders nothing without a message', () => {
    const { container } = render(<ErrorBanner message={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('AlertCard shows severity, title and detail', () => {
    render(<AlertCard severity="High" title="Wilful defaulter" detail="Listed by RBI" />)
    expect(screen.getByText('High')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Wilful defaulter' })).toBeInTheDocument()
  })
})
