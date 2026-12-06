// Keyless mock of the FastAPI backend for UI work and demos: `npm run dev:mock`.
// Serves the fixtures in src/mocks with a realistic delay on 127.0.0.1:8000.
// Set MOCK_FAIL=assess (any path suffix) to make that endpoint return a 500.

import { createServer } from 'node:http'
import {
  sampleAnswer,
  sampleAssessment,
  sampleCam,
  sampleDocument,
  sampleGst,
  sampleResearch,
  sampleSwot,
  sampleVerification,
} from '../src/mocks/fixtures'

const PORT = Number(process.env.MOCK_PORT ?? 8000)
const DELAY_MS = Number(process.env.MOCK_DELAY ?? 900)
const FAIL = process.env.MOCK_FAIL ?? ''

const routes: Record<string, unknown> = {
  '/api/health': { status: 'ok', version: 'mock' },
  '/api/documents/process': sampleDocument,
  '/api/documents/process-text': sampleDocument,
  '/api/verify': sampleVerification,
  '/api/query': sampleAnswer,
  '/api/assess/extract-form': {
    company_name: 'Meridian Polymers Ltd',
    sector: 'Specialty chemicals',
    annual_revenue_cr: 412.6,
    net_profit_cr: 31.4,
    total_debt_cr: 138.5,
    gstin: '27AAACM4821K1Z3',
  },
  '/api/assess': sampleAssessment,
  '/api/swot': sampleSwot,
  '/api/gst/validate': sampleGst,
  '/api/research': sampleResearch,
  '/api/cam/generate': { sections: sampleCam },
}

createServer((req, res) => {
  const path = (req.url ?? '').split('?')[0] ?? ''
  req.resume()
  req.on('end', () => {
    setTimeout(
      () => {
        const body = routes[path]
        if (FAIL && path.endsWith(FAIL)) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ detail: `Mock failure for ${path}` }))
        } else if (body === undefined) {
          res.writeHead(404, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ detail: `No mock for ${path}` }))
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify(body))
        }
      },
      path === '/api/health' ? 0 : DELAY_MS,
    )
  })
}).listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`mock api on http://127.0.0.1:${PORT} (delay ${DELAY_MS}ms)\n`)
})
