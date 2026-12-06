import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { SessionProvider } from '@/lib/store/session-context'
import { createSessionStore, type SessionState } from '@/lib/store/session-store'

/** Renders with a fresh query client and a session store seeded with `state`. */
export function renderWithProviders(ui: ReactElement, state: Partial<SessionState> = {}) {
  const store = createSessionStore(localStorage)
  store.setState(state)
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  })
  const utils = render(
    <QueryClientProvider client={client}>
      <SessionProvider store={store}>{ui}</SessionProvider>
    </QueryClientProvider>,
  )
  return { ...utils, store, user: userEvent.setup() }
}
