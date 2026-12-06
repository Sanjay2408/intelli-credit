'use client'

import { SendHorizonal, Sparkles, User } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { SessionGate } from '@/components/feedback/session-gate'
import { ErrorBanner, PageHeader } from '@/components/feedback/states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { useDocQuery } from '@/lib/api/hooks'
import type { QueryResponse } from '@/lib/api/types'
import { cn } from '@/lib/cn'
import { useSession } from '@/lib/store/session-context'

const SUGGESTIONS = [
  'What is the total revenue and how has it trended?',
  'Are there any litigation or regulatory risks mentioned?',
  'Summarise the debt and borrowing profile.',
  'What is the DSCR and interest coverage?',
]

type Message =
  { role: 'user'; text: string } | { role: 'ai'; text: string; sources: QueryResponse['sources'] }

export function DocQueryView() {
  const chunks = useSession((s) => s.chunks)
  const query = useDocQuery()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [failed, setFailed] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, query.isPending])

  const ask = (question: string) => {
    const q = question.trim()
    if (!q || query.isPending) return
    setInput('')
    setFailed(null)
    setMessages((m) => [...m, { role: 'user', text: q }])
    query.mutate(
      { question: q, chunks },
      {
        onSuccess: (res) =>
          setMessages((m) => [...m, { role: 'ai', text: res.answer, sources: res.sources ?? [] }]),
        onError: () => setFailed(q),
      },
    )
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(input)
  }

  return (
    <SessionGate
      title="Document Q&A"
      subtitle="Ask anything about your uploaded documents"
      ready={chunks.length > 0}
      emptyDetail="Upload documents first, then ask questions answered from them."
    >
      <div className="flex h-[calc(100dvh-8rem)] flex-col">
        <PageHeader
          title="Document Q&A"
          subtitle="Answers grounded in your documents, with the evidence they came from"
        />
        <ErrorBanner
          message={query.error?.message}
          onRetry={failed ? () => ask(failed) : undefined}
        />

        <div
          className="flex-1 space-y-4 overflow-y-auto pb-4"
          role="log"
          aria-live="polite"
          aria-label="Conversation"
        >
          {messages.length === 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-card border border-line bg-surface-card p-4 text-left text-sm text-ink-soft shadow-card transition-shadow hover:shadow-lift"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn('flex gap-3', m.role === 'user' && 'justify-end')}>
              {m.role === 'ai' && (
                <span
                  className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent"
                  aria-hidden
                >
                  <Sparkles className="size-3.5 text-white" />
                </span>
              )}
              <div
                className={cn(
                  'max-w-[80%] rounded-2xl px-5 py-3.5 text-[15px] leading-relaxed',
                  m.role === 'user' ? 'bg-accent text-white' : 'bg-white shadow-card',
                )}
              >
                <span className="sr-only">{m.role === 'user' ? 'You:' : 'IntelliCredit:'}</span>
                <div className="whitespace-pre-line">{m.text}</div>
                {m.role === 'ai' && m.sources.length > 0 && (
                  <details className="mt-3 text-xs text-ink-faint">
                    <summary className="cursor-pointer font-medium">
                      Evidence ({m.sources.length} sources)
                    </summary>
                    <ul className="mt-2 space-y-2">
                      {m.sources.map((s, j) => (
                        <li key={j} className="rounded-lg bg-ink/[0.03] p-2.5">
                          <div className="font-semibold">
                            {s.source} · {s.section}
                          </div>
                          <div className="mt-1 line-clamp-3">{s.text}</div>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
              {m.role === 'user' && (
                <span
                  className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-ink/[0.07]"
                  aria-hidden
                >
                  <User className="size-3.5 text-ink-soft" />
                </span>
              )}
            </div>
          ))}
          {query.isPending && (
            <div role="status" className="flex gap-3">
              <span className="mt-1 size-8 shrink-0 rounded-full bg-accent/20" aria-hidden />
              <div className="flex items-center gap-1.5 rounded-2xl bg-white px-5 py-4 shadow-card">
                <span className="sr-only">Thinking</span>
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="size-1.5 animate-bounce rounded-full bg-ink-faint"
                    style={{ animationDelay: `${d * 120}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={onSubmit}
          className="sticky bottom-4 flex gap-2 rounded-card border border-line bg-surface-card p-2.5 shadow-card"
        >
          <label htmlFor="doc-question" className="sr-only">
            Ask a question about your documents
          </label>
          <Input
            id="doc-question"
            className="border-0 focus:ring-0"
            placeholder="Ask about revenue, debt, risks, compliance…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send"
            disabled={query.isPending || !input.trim()}
          >
            <SendHorizonal aria-hidden />
          </Button>
        </form>
      </div>
    </SessionGate>
  )
}
