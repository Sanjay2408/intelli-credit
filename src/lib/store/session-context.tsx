'use client'

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createSessionStore, type SessionState, type SessionStore } from './session-store'

const StoreContext = createContext<SessionStore | null>(null)

export function SessionProvider({
  children,
  store,
}: {
  children: ReactNode
  store?: SessionStore
}) {
  const [value] = useState(
    () =>
      store ?? createSessionStore(typeof window === 'undefined' ? undefined : window.localStorage),
  )
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

function useStoreInstance(): SessionStore {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useSession must be used inside <SessionProvider>')
  return store
}

/** Subscribe to one slice; the component re-renders only when that slice changes. */
export function useSession<T>(selector: (s: SessionState) => T): T {
  const store = useStoreInstance()
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getServerState()),
  )
}

export function useSetSession() {
  return useStoreInstance().setState
}

const noopSubscribe = () => () => {}

/**
 * False during SSR and the first client render, true after. Screens show a
 * skeleton until then, so a saved session never flashes an empty state.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}
