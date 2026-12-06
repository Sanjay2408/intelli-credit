import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Sidebar } from '@/components/layout/nav'
import { TopNav } from '@/components/layout/top-nav'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'IntelliCredit', template: '%s · IntelliCredit' },
  description:
    'AI-powered corporate credit appraisal: upload financials, get an explainable risk score, decision and bank-format CAM.',
}

export const viewport: Viewport = { themeColor: '#f5f5f7' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>
          <div className="flex min-h-dvh">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <TopNav />
              <main
                id="main"
                className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:px-10"
              >
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  )
}
