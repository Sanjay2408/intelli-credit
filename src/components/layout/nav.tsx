'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  BadgeCheck,
  FilePlus2,
  FileText,
  Globe,
  Grid2x2,
  LayoutGrid,
  MessageSquareText,
  ReceiptText,
  Sparkles,
} from 'lucide-react'
import { cn } from '@/lib/cn'

export const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/new', label: 'New assessment', icon: FilePlus2 },
  { href: '/analysis', label: 'AI analysis', icon: Activity },
  { href: '/recommendation', label: 'Recommendation', icon: BadgeCheck },
  { href: '/cam', label: 'CAM report', icon: FileText },
  { href: '/research', label: 'Research', icon: Globe },
  { href: '/swot', label: 'SWOT', icon: Grid2x2 },
  { href: '/gst', label: 'GST validation', icon: ReceiptText },
  { href: '/query', label: 'Doc Q&A', icon: MessageSquareText },
] as const

export function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg">
      <span className="flex size-8 items-center justify-center rounded-lg bg-accent">
        <Sparkles className="size-4 text-white" aria-hidden />
      </span>
      <span className="text-[17px] font-semibold tracking-tight">IntelliCredit</span>
    </Link>
  )
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <ul className="space-y-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href)
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-accent-soft font-semibold text-accent'
                  : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
              )}
            >
              <Icon className="size-[17px]" aria-hidden />
              {label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-white/70 backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center px-6">
        <Logo />
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks />
      </nav>
      <p className="px-6 py-5 text-[11px] leading-relaxed text-ink-faint">
        AI corporate credit appraisal engine
      </p>
    </aside>
  )
}
