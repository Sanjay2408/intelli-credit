import { sampleAssessment, sampleChunks } from '@/mocks/fixtures'
import { actions, createSessionStore, HISTORY_LIMIT, initialState } from './session-store'

const doc = {
  filename: 'Meridian_AR_FY24.pdf',
  doc_type_label: 'Annual Report',
  num_chunks: 2,
  company_name: '',
}

describe('session store', () => {
  it('starts empty and persists each changed key', () => {
    const store = createSessionStore(localStorage)
    expect(store.getState()).toEqual(initialState)
    store.setState({ company: { name: 'Meridian', sector: 'Chemicals', loanCr: '50' } })
    expect(JSON.parse(localStorage.getItem('ic_company')!)).toEqual({
      name: 'Meridian',
      sector: 'Chemicals',
      loanCr: '50',
    })
    expect(localStorage.getItem('ic_chunks')).toBeNull()
  })

  it('restores a saved session, including one saved by v2 of the app', () => {
    localStorage.setItem('ic_assessment', JSON.stringify(sampleAssessment))
    expect(createSessionStore(localStorage).getState().assessment).toEqual(sampleAssessment)
  })

  it('ignores a corrupt value instead of crashing', () => {
    localStorage.setItem('ic_history', '{not json')
    expect(createSessionStore(localStorage).getState().history).toEqual([])
  })

  it('keeps working in memory when storage is full', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError')
      },
    } as unknown as Storage
    const store = createSessionStore(full)
    store.setState({ chunks: sampleChunks })
    expect(store.getState().chunks).toHaveLength(2)
  })

  it('notifies subscribers and stops after unsubscribe', () => {
    const store = createSessionStore()
    const listener = vi.fn()
    const off = store.subscribe(listener)
    store.setState({ verification: null })
    off()
    store.setState({ verification: null })
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('actions', () => {
  it('replaces chunks when the same file is uploaded twice', () => {
    let s = {
      ...initialState,
      ...actions.addDocument(initialState, doc, sampleChunks, ['AAACM4821K'], []),
    }
    s = { ...s, ...actions.addDocument(s, doc, sampleChunks, ['AAACM4821K'], ['27AAACM4821K1Z3']) }
    expect(s.documents).toHaveLength(1)
    expect(s.chunks).toHaveLength(2)
    expect(s.ids).toEqual({ pans: ['AAACM4821K'], gstins: ['27AAACM4821K1Z3'] })
  })

  it('removes a document with its chunks', () => {
    const s = { ...initialState, ...actions.addDocument(initialState, doc, sampleChunks, [], []) }
    expect(actions.removeDocument(s, doc.filename)).toEqual({ chunks: [], documents: [] })
  })

  it('records history newest first and caps it', () => {
    const company = { name: 'Meridian', sector: '', loanCr: '' }
    const history = Array.from({ length: HISTORY_LIMIT }, (_, i) => ({
      company: `Old ${i}`,
      risk_score: 50,
      risk_band: 'Medium' as const,
      decision: 'conditional' as const,
      date: `2026-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00.000Z`,
    }))
    const next = actions.completeAssessment(
      { ...initialState, history },
      sampleAssessment,
      company,
      new Date('2026-12-06T00:00:00Z'),
    )
    expect(next.history).toHaveLength(HISTORY_LIMIT)
    expect(next.history[0]).toMatchObject({
      company: 'Meridian',
      risk_score: 38,
      date: '2026-12-06T00:00:00.000Z',
    })
    expect(next.assessment).toBe(sampleAssessment)
  })

  it('reset clears the session but keeps history', () => {
    const history = [
      {
        company: 'A',
        risk_score: 1,
        risk_band: 'Low' as const,
        decision: 'approved' as const,
        date: '',
      },
    ]
    const after = actions.reset({ ...initialState, chunks: sampleChunks, history })
    expect(after.chunks).toEqual([])
    expect(after.history).toBe(history)
  })
})
