import type { Mode, Scenario } from '../utils/sigmaAlgorithm'

export type TimeUnit = 'auto' | 'ms'

export interface BenchmarkRow {
  id: number
  n: number
  scenario: Scenario
  mode: Mode
  iterativeMs: number | null
  recursiveMs: number | null
  iterativeMedianMs: number | null
  recursiveMedianMs: number | null
  differenceMs: number | null
  speedup: number | null
  winner: 'iterative' | 'recursive' | 'tie' | null
  gcd: number
  consistent: boolean
  iterModuloOps: number
  recModuloOps: number
  iterRecursiveCalls: number
  recRecursiveCalls: number
  iterMaxDepth: number
  recMaxDepth: number
  pureGcd: boolean
  earlyExit: boolean
  batchSize: number
  runs: number
  seed: number
  initialPreview: string
  finalPreview: string
}

export const SCENARIO_META: Record<
  Scenario,
  { label: string; shortLabel: string; subtitle: string; complexityNote: string }
> = {
  best: {
    label: 'Best Case',
    shortLabel: 'Best',
    subtitle: 'Semua ruas bernilai sama (100 m) · Ω(N)',
    complexityNote: '1 operasi modulo per langkah karena 100 % 100 = 0',
  },
  average: {
    label: 'Average Case',
    shortLabel: 'Average',
    subtitle: 'Simulasi jalan Purwokerto (Seeded PRNG)',
    complexityNote: 'Distribusi jarak ruas realistis sekitar -7.424°, 109.230°',
  },
  worst: {
    label: 'Worst Case',
    shortLabel: 'Worst',
    subtitle: 'Pasangan Fibonacci 987 & 610 · Teorema Lamé',
    complexityNote: 'Rantai pembagian maksimum per pasangan bilangan berurutan',
  },
}

export const MODE_META: Record<Mode, { label: string; shortLabel: string }> = {
  both: { label: 'Bandingkan Keduanya', shortLabel: 'Keduanya' },
  iterative: { label: 'Iteratif', shortLabel: 'Iteratif' },
  recursive: { label: 'Rekursif', shortLabel: 'Rekursif' },
}

export function formatN(n: number): string {
  return n.toLocaleString('id-ID')
}

export function formatMsCell(ms: number | null, unit: TimeUnit = 'ms'): string {
  if (ms === null) return '—'
  if (unit === 'auto' && ms < 0.05) {
    const us = ms * 1000
    return `${us < 10 ? us.toFixed(2) : us.toFixed(1)} µs`
  }
  const value = ms < 1 ? ms.toFixed(5) : ms.toFixed(4)
    return unit === 'auto' ? `${value} ms` : value
}

export function formatDurationBadge(ms: number | null, unit: TimeUnit = 'auto'): string {
  if (ms === null) return '—'
  if (unit === 'auto' && ms < 0.1) {
    const us = ms * 1000
    return `${us < 10 ? us.toFixed(2) : us.toFixed(1)} µs`
  }
  return `${ms < 1 ? ms.toFixed(4) : ms.toFixed(3)} ms`
}

export function formatNumberCompact(value: number): string {
  return value.toLocaleString('id-ID')
}
