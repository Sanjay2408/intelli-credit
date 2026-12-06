import type { Assessment, Chunk, RiskBand, Verification, Decision } from '@/lib/api/types'
import { logger } from '@/lib/logger'

// The whole credit session lives in the browser: chunks are sent with each
// request, so the serverless backend stays stateless and every visitor gets an
// isolated session. Each field persists under its own localStorage key; the
// keys match v2 of the app, so existing sessions survive the migration.

export interface DocumentMeta {
  filename: string
  doc_type_label: string
  num_chunks: number
  company_name: string
}

export interface Company {
  name: string
  sector: string
  loanCr: string
}

export interface HistoryEntry {
  company: string
  risk_score: number
  risk_band: RiskBand
  decision: Decision
  date: string
}

export interface SessionState {
  chunks: Chunk[]
  documents: DocumentMeta[]
  company: Company
  assessment: Assessment | null
  history: HistoryEntry[]
  ids: { pans: string[]; gstins: string[] }
  verification: Verification | null
}

export const HISTORY_LIMIT = 50

export const initialState: SessionState = {
  chunks: [],
  documents: [],
  company: { name: '', sector: '', loanCr: '' },
  assessment: null,
  history: [],
  ids: { pans: [], gstins: [] },
  verification: null,
}

const KEYS: Record<keyof SessionState, string> = {
  chunks: 'ic_chunks',
  documents: 'ic_documents',
  company: 'ic_company',
  assessment: 'ic_assessment',
  history: 'ic_history',
  ids: 'ic_ids',
  verification: 'ic_verification',
}

type Updater = Partial<SessionState> | ((s: SessionState) => Partial<SessionState>)
type Listener = () => void

export interface SessionStore {
  getState: () => SessionState
  getServerState: () => SessionState
  setState: (u: Updater) => void
  subscribe: (l: Listener) => () => void
}

function readStorage(storage: Storage | undefined): SessionState {
  if (!storage) return initialState
  const state = { ...initialState }
  for (const key of Object.keys(KEYS) as (keyof SessionState)[]) {
    try {
      const raw = storage.getItem(KEYS[key])
      if (raw !== null) (state as Record<string, unknown>)[key] = JSON.parse(raw)
    } catch {
      logger.warn('ignoring corrupt session value', { key })
    }
  }
  return state
}

export function createSessionStore(storage?: Storage): SessionStore {
  let state = readStorage(storage)
  const listeners = new Set<Listener>()

  return {
    getState: () => state,
    getServerState: () => initialState,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setState(update) {
      const patch = typeof update === 'function' ? update(state) : update
      state = { ...state, ...patch }
      for (const key of Object.keys(patch) as (keyof SessionState)[]) {
        try {
          storage?.setItem(KEYS[key], JSON.stringify(state[key]))
        } catch {
          // Quota exceeded is realistic with big documents; the in-memory session still works.
          logger.warn('could not persist session value', { key })
        }
      }
      listeners.forEach((l) => l())
    },
  }
}

// ---- actions: pure functions of state, so they are easy to test ----

export function historyEntry(a: Assessment, company: string, now = new Date()): HistoryEntry {
  return {
    company,
    risk_score: a.risk_score,
    risk_band: a.risk_band,
    decision: a.decision,
    date: now.toISOString(),
  }
}

export const actions = {
  addDocument: (
    s: SessionState,
    doc: DocumentMeta,
    chunks: Chunk[],
    pans: string[],
    gstins: string[],
  ) => ({
    // Re-uploading a file replaces its earlier chunks instead of double-counting them.
    chunks: [...s.chunks.filter((c) => c.source !== doc.filename), ...chunks],
    documents: [...s.documents.filter((d) => d.filename !== doc.filename), doc],
    ids: {
      pans: [...new Set([...s.ids.pans, ...pans])],
      gstins: [...new Set([...s.ids.gstins, ...gstins])],
    },
  }),
  removeDocument: (s: SessionState, filename: string) => ({
    chunks: s.chunks.filter((c) => c.source !== filename),
    documents: s.documents.filter((d) => d.filename !== filename),
  }),
  completeAssessment: (s: SessionState, a: Assessment, company: Company, now = new Date()) => ({
    company,
    assessment: a,
    history: [historyEntry(a, company.name, now), ...s.history].slice(0, HISTORY_LIMIT),
  }),
  reset: (s: SessionState): Partial<SessionState> => ({ ...initialState, history: s.history }),
}
