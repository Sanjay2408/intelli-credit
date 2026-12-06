'use client'

import dynamic from 'next/dynamic'
import { createElement } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

const loading = () => createElement(Skeleton, { className: 'h-60 w-full' })

export const TrendChart = dynamic(() => import('./charts').then((m) => m.TrendChart), {
  ssr: false,
  loading,
})
export const RiskHistoryChart = dynamic(() => import('./charts').then((m) => m.RiskHistoryChart), {
  ssr: false,
  loading,
})
export const RiskDistributionChart = dynamic(
  () => import('./charts').then((m) => m.RiskDistributionChart),
  {
    ssr: false,
    loading,
  },
)
export const ScoreRadar = dynamic(() => import('./charts').then((m) => m.ScoreRadar), {
  ssr: false,
  loading,
})

export { RiskGauge } from './risk-gauge'
