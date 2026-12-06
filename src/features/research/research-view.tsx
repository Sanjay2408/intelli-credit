'use client'

import { Globe, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FadeIn } from '@/components/feedback/fade-in'
import { FindingsGrid } from '@/components/feedback/findings'
import { ErrorBanner, LoadingState, PageHeader } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/field'
import { PageSkeleton } from '@/components/ui/skeleton'
import { useResearch } from '@/lib/api/hooks'
import { useHydrated, useSession } from '@/lib/store/session-context'

export function ResearchView() {
  const hydrated = useHydrated()
  const company = useSession((s) => s.company)
  const research = useResearch()
  const [query, setQuery] = useState('')
  const [lastQuery, setLastQuery] = useState('')

  if (!hydrated) return <PageSkeleton />

  const run = (q = '') => {
    setLastQuery(q)
    research.mutate({ name: company.name, sector: company.sector, query: q })
  }
  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    if (query.trim()) run(query.trim())
  }
  const result = research.data
  const empty = result && !result.summary && !(result.insights ?? []).length && !result.raw_report

  return (
    <div>
      <PageHeader
        title="Research insights"
        subtitle="Live web intelligence: news, litigation, regulators, sector outlook"
      >
        <Button
          onClick={() => run()}
          loading={research.isPending && !lastQuery}
          disabled={!company.name || research.isPending}
        >
          {!(research.isPending && !lastQuery) && <Globe aria-hidden />}
          Research {company.name || 'company'}
        </Button>
      </PageHeader>
      {!company.name && (
        <p className="-mt-4 mb-6 text-sm text-ink-faint">
          Run an assessment to research its company, or search below.
        </p>
      )}
      <ErrorBanner message={research.error?.message} onRetry={() => run(lastQuery)} />

      <form
        role="search"
        onSubmit={onSearch}
        className="mb-6 flex gap-2 rounded-card border border-line bg-surface-card p-2 shadow-card"
      >
        <label htmlFor="research-query" className="sr-only">
          Custom web search
        </label>
        <Input
          id="research-query"
          className="border-0 focus:ring-0"
          placeholder="e.g. RBI penalties on NBFC gold loan companies 2026"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button
          type="submit"
          variant="secondary"
          size="icon"
          aria-label="Search"
          disabled={!query.trim() || research.isPending}
        >
          <Search aria-hidden />
        </Button>
      </form>

      {research.isPending && (
        <LoadingState label="Searching the web and summarising risk signals…" />
      )}

      {empty && !research.isPending && (
        <Card className="py-12 text-center text-ink-soft">
          No public information came back. Try a narrower query.
        </Card>
      )}

      {result && !research.isPending && !empty && (
        <FadeIn className="space-y-6">
          {result.summary && (
            <Card>
              <CardTitle className="mb-2">Executive summary</CardTitle>
              <p className="text-[15px] leading-relaxed text-ink-soft">{result.summary}</p>
            </Card>
          )}
          <FindingsGrid
            title="Risk insights"
            items={(result.insights ?? []).map((it) => ({
              ...it,
              title: it.category ? `${it.category}: ${it.title}` : it.title,
            }))}
          />
          {result.raw_report && (
            <Card>
              <details>
                <summary className="cursor-pointer font-semibold">Full research report</summary>
                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-ink-soft">
                  {result.raw_report}
                </p>
              </details>
            </Card>
          )}
        </FadeIn>
      )}
    </div>
  )
}
