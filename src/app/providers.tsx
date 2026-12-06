'use client'

import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { logger } from '@/lib/logger'
import { SessionProvider } from '@/lib/store/session-context'

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      // LLM endpoints are slow and not idempotent in cost: never retry silently.
      mutations: { retry: false },
      queries: { retry: 1, staleTime: 60_000, refetchOnWindowFocus: false },
    },
    mutationCache: new MutationCache({
      onError: (error, _vars, _ctx, mutation) =>
        logger.error('mutation failed', {
          key: mutation.options.mutationKey,
          message: error.message,
        }),
    }),
  })
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient)
  return (
    <QueryClientProvider client={client}>
      <SessionProvider>{children}</SessionProvider>
    </QueryClientProvider>
  )
}
