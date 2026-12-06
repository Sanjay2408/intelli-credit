import {
  DASH,
  fileSlug,
  formatCr,
  formatDate,
  formatMonths,
  formatPct,
  formatRatio,
  toNumber,
} from './format'

describe('toNumber', () => {
  it.each([
    [12, 12],
    ['12.5', 12.5],
    ['-3', -3],
    ['0', 0],
  ])('parses %p', (input, expected) => expect(toNumber(input)).toBe(expected))

  it.each([null, undefined, '', '   ', 'abc', NaN, Infinity])('treats %p as missing', (input) =>
    expect(toNumber(input as never)).toBeNull(),
  )
})

describe('formatCr', () => {
  it('uses Indian digit grouping', () => {
    expect(formatCr(123456.5)).toBe('₹1,23,456.5 Cr')
  })
  it('keeps a real zero', () => {
    expect(formatCr(0)).toBe('₹0 Cr')
  })
  it('shows the placeholder instead of NaN or 0 for missing data', () => {
    expect(formatCr(null)).toBe(DASH)
    expect(formatCr('')).toBe(DASH)
    expect(formatCr('n/a')).toBe(DASH)
  })
  it('shows losses with a minus sign', () => {
    expect(formatCr(-4.2)).toBe('₹-4.2 Cr')
  })
})

describe('percent, ratio and tenor', () => {
  it('rounds without trailing zeros', () => {
    expect(formatPct(10.25)).toBe('10.25%')
    expect(formatPct(7.6149)).toBe('7.61%')
    expect(formatPct(12)).toBe('12%')
  })
  it('formats ratios with an optional suffix', () => {
    expect(formatRatio(1.6234, 'x')).toBe('1.62x')
    expect(formatRatio(null)).toBe(DASH)
  })
  it('pluralises months', () => {
    expect(formatMonths(1)).toBe('1 month')
    expect(formatMonths(60)).toBe('60 months')
    expect(formatMonths(undefined)).toBe(DASH)
  })
})

describe('formatDate and fileSlug', () => {
  it('formats ISO dates and rejects bad input', () => {
    expect(formatDate('2026-03-31T10:00:00.000Z')).toBe('31 Mar 2026')
    expect(formatDate('not a date')).toBe(DASH)
  })
  it('builds safe file names', () => {
    expect(fileSlug('Meridian Ind. Ltd')).toBe('Meridian_Ind_Ltd')
    expect(fileSlug('  ***  ')).toBe('company')
  })
})
