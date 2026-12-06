'use client'

// Recharts is ~100 KB gzipped, so screens load this module with next/dynamic
// (see ./index.ts) and it never ships in the first-load bundle.

import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { RiskBand } from '@/lib/api/types'

const BAND_FILL: Record<RiskBand, string> = {
  Low: 'var(--color-risk-low)',
  Medium: 'var(--color-chart-3)',
  High: 'var(--color-risk-high)',
}
const axis = { fontSize: 11, fill: 'var(--color-ink-faint)' }
const cursor = { fill: 'rgb(0 0 0 / 0.03)' }

export function TrendChart({
  data,
}: {
  data: { year: string; Revenue: number; Profit: number; Debt: number }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} accessibilityLayer>
        <XAxis dataKey="year" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} width={44} />
        <Tooltip cursor={cursor} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')} Cr`} />
        <Legend />
        <Bar dataKey="Revenue" fill="var(--color-chart-1)" radius={[5, 5, 0, 0]} />
        <Bar dataKey="Profit" fill="var(--color-chart-2)" radius={[5, 5, 0, 0]} />
        <Bar dataKey="Debt" fill="var(--color-chart-3)" radius={[5, 5, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function RiskHistoryChart({
  data,
}: {
  data: { name: string; score: number; band: RiskBand }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} accessibilityLayer>
        <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tick={axis} axisLine={false} tickLine={false} width={30} />
        <Tooltip cursor={cursor} />
        <Bar dataKey="score" name="Risk score" radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={BAND_FILL[d.band] ?? 'var(--color-accent)'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function RiskDistributionChart({ data }: { data: { name: RiskBand; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
        >
          {data.map((d) => (
            <Cell key={d.name} fill={BAND_FILL[d.name]} />
          ))}
        </Pie>
        <Legend />
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ScoreRadar({ data }: { data: { dim: string; score: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} outerRadius="75%">
        <PolarGrid stroke="var(--color-line)" />
        <PolarAngleAxis dataKey="dim" tick={axis} />
        <Radar
          dataKey="score"
          stroke="var(--color-accent)"
          fill="var(--color-accent)"
          fillOpacity={0.25}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
