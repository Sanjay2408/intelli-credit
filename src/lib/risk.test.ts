import { bandCounts, bandForScore, clampScore, gaugePoint, SCORE_DIMENSIONS } from './risk'

describe('risk helpers', () => {
  it('clamps and rounds scores into 0-100', () => {
    expect(clampScore(-5)).toBe(0)
    expect(clampScore(140)).toBe(100)
    expect(clampScore(42.6)).toBe(43)
    expect(clampScore(NaN)).toBe(0)
  })

  it('matches the backend band thresholds at the boundaries', () => {
    expect(bandForScore(34)).toBe('Low')
    expect(bandForScore(35)).toBe('Medium')
    expect(bandForScore(64)).toBe('Medium')
    expect(bandForScore(65)).toBe('High')
  })

  it('weights sum to exactly 100%', () => {
    const total = SCORE_DIMENSIONS.reduce((s, d) => s + d.weight, 0)
    expect(total).toBeCloseTo(1, 10)
  })

  it('places the gauge needle left, top and right', () => {
    const p = (s: number) => gaugePoint(s, 100, 100, 50)
    expect(p(0).x).toBeCloseTo(50)
    expect(p(0).y).toBeCloseTo(100)
    expect(p(50).x).toBeCloseTo(100)
    expect(p(50).y).toBeCloseTo(50)
    expect(p(100).x).toBeCloseTo(150)
  })

  it('counts bands', () => {
    expect(
      bandCounts([{ risk_band: 'High' }, { risk_band: 'Low' }, { risk_band: 'High' }]),
    ).toEqual({
      High: 2,
      Medium: 0,
      Low: 1,
    })
  })
})
