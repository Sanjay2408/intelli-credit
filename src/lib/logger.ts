/* eslint-disable no-console -- this module is the one sanctioned place for console output */

type Level = 'debug' | 'info' | 'warn' | 'error'
type Context = Record<string, unknown>

const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 }
const MIN: Level = process.env.NODE_ENV === 'production' ? 'warn' : 'debug'

function emit(level: Level, message: string, context?: Context) {
  if (ORDER[level] < ORDER[MIN] || process.env.NODE_ENV === 'test') return
  const entry = { level, message, time: new Date().toISOString(), ...context }
  const sink = level === 'debug' ? console.debug : console[level]
  sink(JSON.stringify(entry))
}

/** Structured logger: one JSON line per event instead of ad-hoc console calls. */
export const logger = {
  debug: (m: string, c?: Context) => emit('debug', m, c),
  info: (m: string, c?: Context) => emit('info', m, c),
  warn: (m: string, c?: Context) => emit('warn', m, c),
  error: (m: string, c?: Context) => emit('error', m, c),
}
