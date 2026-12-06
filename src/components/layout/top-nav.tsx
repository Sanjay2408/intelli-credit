'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { FileStack, Menu, RotateCcw, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { actions } from '@/lib/store/session-store'
import { useHydrated, useSession, useSetSession } from '@/lib/store/session-context'
import { Logo, NavLinks } from './nav'

function MobileNav() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
          <Menu />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden" />
        <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-surface-card shadow-lift md:hidden">
          <div className="flex h-16 items-center justify-between px-5">
            <Dialog.Title asChild>
              <div>
                <Logo />
              </div>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close navigation">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Pages of the credit appraisal workflow
          </Dialog.Description>
          <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-2">
            <NavLinks onNavigate={() => setOpen(false)} />
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function TopNav() {
  const hydrated = useHydrated()
  const company = useSession((s) => s.company)
  const docCount = useSession((s) => s.documents.length)
  const setSession = useSetSession()
  const router = useRouter()
  const pathname = usePathname()
  const hasSession = hydrated && (company.name !== '' || docCount > 0)

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur-xl sm:px-6 md:px-10">
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav />
        <div className="md:hidden">
          <Logo />
        </div>
        <div
          className="hidden min-w-0 items-center gap-2 text-sm text-ink-soft md:flex"
          aria-live="polite"
        >
          {hasSession && company.name ? (
            <>
              <span className="truncate font-semibold text-ink">{company.name}</span>
              {company.sector && <span className="text-ink-faint">· {company.sector}</span>}
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 text-xs">
                <FileStack className="size-3" aria-hidden /> {docCount} doc
                {docCount === 1 ? '' : 's'}
              </span>
            </>
          ) : (
            <span className="text-ink-faint">No active assessment</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {hasSession && (
          <ConfirmDialog
            title="Clear this session?"
            description="This removes the uploaded documents, company details and current assessment from this browser. Your assessment history stays."
            confirmLabel="Clear session"
            onConfirm={() => {
              setSession(actions.reset)
              router.push('/new')
            }}
            trigger={
              <Button variant="secondary" size="sm">
                <RotateCcw aria-hidden /> Reset
              </Button>
            }
          />
        )}
        {pathname !== '/new' && (
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/new">New assessment</Link>
          </Button>
        )}
      </div>
    </header>
  )
}
