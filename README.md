# IntelliCredit: AI corporate credit appraisal

Upload a company's financial documents and get an explainable credit decision: a 0 to 100 risk score, approve / conditional / reject, recommended amount, rate and tenor, risk alerts, SWOT, GST reconciliation, live web research, and a bank-format Credit Appraisal Memo (CAM) you can export as PDF or DOCX.

Started as a team project at the IIT Hyderabad hackathon ([original repo](https://github.com/Priyanshu-Madhup/intelli_credit)). I rebuilt the backend for serverless in v2, and in v3 (this branch) I rewrote the whole frontend in Next.js 15, React 19 and TypeScript.

## What changed in v3

|               | v2                                                   | v3                                                                                                                                                    |
| ------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | Vite SPA, React 18, plain JS                         | **Next.js 15 App Router, React 19, TypeScript strict** (`noUncheckedIndexedAccess`)                                                                   |
| Styling       | Tailwind 3, ad-hoc colors                            | **Tailwind v4 design tokens** in `globals.css` (`@theme`): color, risk, chart, radius, shadow. No raw hex in components                               |
| Components    | Page-local markup                                    | **Radix + shadcn-style primitives** (Button with `cva`, Field, Badge, Accordion, AlertDialog, Dialog) and **32 Storybook stories**                    |
| Data fetching | `fetch` + `useState` per page                        | **Axios client + TanStack Query** mutations; one `ApiError` type turns FastAPI errors, timeouts, 413s and network failures into plain messages        |
| States        | Spinner, sometimes an error                          | **Loading, error with retry, empty and skeleton** states on every screen                                                                              |
| Tests         | None                                                 | **83 Vitest + Testing Library tests**, 76% line coverage, including the full assessment flow                                                          |
| Accessibility | Mouse-only dropzone, `window.confirm`, no mobile nav | Keyboard dropzone, labelled fields with linked errors, focus-trapped dialogs, skip link, mobile nav. **axe: 0 WCAG A/AA violations** on all 9 screens |
| Quality gates | None                                                 | ESLint (core web vitals + TS), Prettier, **Husky + lint-staged**, GitHub Actions CI                                                                   |
| Logging       | `console`                                            | Structured JSON logger; `no-console` lint rule                                                                                                        |

Lighthouse (mobile, production build): `/new` Performance 99, Accessibility 100, Best Practices 100, SEO 100, LCP 1.8 s, CLS 0. Dashboard: Performance 95, LCP 2.6 s.

## Architecture

```
Next.js 15 (App Router)                     FastAPI (api/index.py)
  app/<route>/page.tsx   static shell          /api/documents/process(-text)
  features/<screen>/     client views          /api/verify  /api/query
  components/ui          design system         /api/assess  /api/assess/extract-form
  lib/api                axios + TanStack ──►  /api/swot  /api/gst/validate
  lib/store              session store         /api/research  /api/cam/generate|docx
                         (localStorage)               │
                                                      ▼
                                          Groq: llama-3.3-70b (analysis),
                                          llama-4-scout (OCR), compound-mini (web)
```

**The session lives in the browser.** Document chunks are kept client-side and sent with each request, so the backend is stateless and every visitor gets an isolated session. `lib/store/session-store.ts` is a small external store read through `useSyncExternalStore`, so a component re-renders only when the slice it selects changes. It keeps v2's localStorage keys, so existing sessions survive the upgrade.

**No hydration flash.** Screens render a server-side heading and a skeleton until the saved session is read, then the real content. An empty saved session never flashes an empty state, and the heading is the LCP element.

**Large files never hit the 4.5 MB serverless limit.** `lib/extract.ts` decides per file: small files upload as-is; large PDFs and spreadsheets are read in the browser (pdf.js, SheetJS) and only their text is sent.

**Money is never guessed.** Every formatter in `lib/format.ts` shows a placeholder for missing or non-numeric values instead of `0` or `NaN`. The form sends blanks as `null`, never `0`, so the model is not told a company has zero debt. A net loss is allowed; a negative loan is not.

**Heavy code loads on demand.** Recharts, jsPDF, pdf.js and SheetJS are dynamic imports. Shared first-load JS is 103 KB.

## Run it

Needs Node 24 (`.nvmrc`; 22 also works) and Python 3.10+.

```bash
npm install

# Option A: no API key. A mock backend serves realistic sample data.
npm run dev:mock          # terminal 1, http://127.0.0.1:8000
npm run dev               # terminal 2, http://localhost:3000

# Option B: the real backend
pip install -r requirements.txt uvicorn
cp .env.example .env      # add GROQ_API_KEY
npm run dev:api           # terminal 1
npm run dev               # terminal 2
```

`MOCK_FAIL=assess npm run dev:mock` makes one endpoint return a 500, to see the error states.

| Script              | What it does                                                     |
| ------------------- | ---------------------------------------------------------------- |
| `npm run check`     | typecheck, lint, format check, tests (what CI runs, minus build) |
| `npm run coverage`  | tests with v8 coverage                                           |
| `npm run storybook` | component library at http://localhost:6006                       |
| `npm run build`     | production build                                                 |

Git hooks: pre-commit runs lint-staged, the type check and the critical-flow tests (assessment, session store, API client); pre-push runs the full suite.

## Tests

The flows a credit analyst depends on are tested through the UI, with the API module mocked:

- **New assessment:** validation blocks the request and explains each field; errors clear as soon as auto-fill fixes them; upload fills the name and triggers PAN/GSTIN verification; one failed file does not lose the others; submit sends exact numbers (blanks as `null`, losses negative), saves history and navigates; a timeout shows a working retry.
- **Screens:** empty states link to the next step; analysis, recommendation and GST show exact formatted figures; CAM generation stores sections; Doc Q&A shows evidence and retries a failed question.
- **Units:** formatters (Indian digit grouping, placeholders), risk band thresholds matching the backend, gauge geometry, error normalisation, upload routing, store persistence (corrupt values, full storage, history cap).

## Deploy

Vercel: import the repo and set `GROQ_API_KEY`. `vercel.json` routes `/api/*` to the Python function and Next.js serves everything else. To run the API elsewhere, set `API_ORIGIN` at build time and Next will proxy `/api/*` to it.

## What I would improve next

- Move the session from localStorage to IndexedDB: a few large annual reports can hit the 5 MB localStorage quota (the app keeps working in memory when that happens, but the session no longer survives a refresh).
- Stream LLM responses so the assessment shows progress instead of a 20 to 40 second wait.
- Playwright end-to-end tests against the mock API in CI.
- A dark theme: the token layer makes this mostly a second `@theme` block.
