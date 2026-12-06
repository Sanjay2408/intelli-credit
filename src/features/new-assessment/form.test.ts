import { sampleChunks } from '@/mocks/fixtures'
import { emptyForm, mergeExtracted, toAssessRequest, validateForm } from './form'

const valid = { ...emptyForm(), name: 'Meridian Polymers Ltd', loanCr: '50' }

describe('validateForm', () => {
  it('passes a minimal valid form', () => {
    expect(validateForm(valid, 3)).toEqual({})
  })

  it('requires a company name and at least one document', () => {
    expect(validateForm(emptyForm(), 0)).toEqual({
      name: expect.any(String),
      documents: expect.any(String),
    })
  })

  it('rejects zero, negative or non-numeric amounts', () => {
    expect(validateForm({ ...valid, loanCr: '0' }, 1).loanCr).toBeDefined()
    expect(validateForm({ ...valid, revenue: '-1' }, 1).revenue).toBeDefined()
    expect(validateForm({ ...valid, debt: 'lots' }, 1).debt).toBeDefined()
  })

  it('allows a net loss but not text in profit', () => {
    expect(validateForm({ ...valid, profit: '-12.5' }, 1).profit).toBeUndefined()
    expect(validateForm({ ...valid, profit: 'abc' }, 1).profit).toBeDefined()
  })

  it('checks GSTIN format case-insensitively', () => {
    expect(validateForm({ ...valid, gstin: '27aaacm4821k1z3' }, 1).gstin).toBeUndefined()
    expect(validateForm({ ...valid, gstin: '27AAACM4821K' }, 1).gstin).toBeDefined()
  })
})

describe('toAssessRequest', () => {
  it('sends blanks as null, never as 0', () => {
    const req = toAssessRequest(
      { ...valid, profit: '', revenue: '412.6', gstin: ' 27aaacm4821k1z3 ' },
      sampleChunks,
    )
    expect(req).toMatchObject({
      company_name: 'Meridian Polymers Ltd',
      requested_loan_cr: 50,
      annual_revenue_cr: 412.6,
      net_profit_cr: null,
      total_debt_cr: null,
      gstin: '27AAACM4821K1Z3',
    })
    expect(req.chunks).toBe(sampleChunks)
  })
})

describe('mergeExtracted', () => {
  it('fills empty fields and never overwrites what the analyst typed', () => {
    const merged = mergeExtracted(
      { ...emptyForm(), name: 'Typed Name', profit: '' },
      { company_name: 'Extracted', sector: 'Chemicals', net_profit_cr: 0, annual_revenue_cr: null },
    )
    expect(merged.name).toBe('Typed Name')
    expect(merged.sector).toBe('Chemicals')
    expect(merged.profit).toBe('0')
    expect(merged.revenue).toBe('')
  })
})
