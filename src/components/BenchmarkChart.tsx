import { useEffect, useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BoltIcon, LayersIcon } from './Icons'
import {
  formatDurationBadge,
  formatN,
  formatNumberCompact,
  SCENARIO_META,
  type BenchmarkRow,
  type TimeUnit,
} from '../types/benchmark'
import type { Mode, Scenario } from '../utils/sigmaAlgorithm'

type ChartMetric = 'time' | 'modulo' | 'calls'
type XScale = 'log' | 'linear'
type ChartView = 'active' | 'scenarios'

interface BenchmarkChartProps {
  rows: BenchmarkRow[]
  activeScenario: Scenario
  activeMode: Mode
  timeUnit: TimeUnit
  busy: boolean
  onRunFull: () => void
  onRunAllScenarios: () => void
}

const LOG_TICKS = [1, 10, 20, 50, 100, 500, 1000, 2500, 5000, 10000]
const MOBILE_LOG_TICKS = [1, 10, 100, 1000, 10000]

function formatCompactAxisTick(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(value % 1_000 === 0 ? 0 : 1)}K`
  return String(value)
}

interface TooltipPayloadItem {
  name: string
  value: number
  color: string
  dataKey: string
  payload: Record<string, unknown>
}

function CustomTooltip({
  active,
  payload,
  metric,
  timeUnit,
  view,
}: {
  active?: boolean
  payload?: TooltipPayloadItem[]
  metric: ChartMetric
  timeUnit: TimeUnit
  view: ChartView
}) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  const formatVal = (v: unknown) => {
    if (typeof v !== 'number') return '—'
    if (metric === 'time') return formatDurationBadge(v, timeUnit)
    return formatNumberCompact(Math.round(v))
  }

  if (view === 'scenarios') {
    return (
      <div className="w-max max-w-[240px] rounded-md border border-ink-200 bg-white/95 p-2.5 text-xs shadow-pop sm:min-w-[230px] sm:max-w-[290px] sm:p-3">
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-ink-100 pb-1.5">
          <span className="font-mono-tabular font-semibold text-ink-900">
            N = {formatN(Number(row.n))}
          </span>
          <span className="text-[11px] font-medium text-ink-500">Perbandingan</span>
        </div>
        <div className="space-y-1">
          {payload.map((entry) => (
            <div key={entry.dataKey} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink-700">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="font-mono-tabular shrink-0 font-semibold text-ink-900">
                {formatVal(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const typedRow = row as unknown as BenchmarkRow
  return (
    <div className="w-max max-w-[245px] rounded-md border border-ink-200 bg-white/95 p-3 text-xs shadow-pop sm:min-w-[245px] sm:max-w-[300px] sm:p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b border-ink-100 pb-2">
        <span className="font-mono-tabular text-sm font-semibold text-ink-900">
          N = {formatN(typedRow.n)}
        </span>
        <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">
          {SCENARIO_META[typedRow.scenario].shortLabel} · FPB {formatNumberCompact(typedRow.gcd)}
        </span>
      </div>

      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-1.5 font-semibold text-ink-700">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="font-mono-tabular shrink-0 font-semibold text-ink-900">
              {formatVal(entry.value)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 space-y-1 border-t border-ink-100 pt-2 text-[11px] text-ink-600">
        {typedRow.differenceMs !== null && (
          <div className="flex justify-between gap-2">
            <span>Selisih waktu</span>
            <span className="font-mono-tabular text-right font-semibold text-ink-800">
              {formatDurationBadge(typedRow.differenceMs, timeUnit)}
              {typedRow.speedup ? ` (${typedRow.speedup.toFixed(2)}×)` : ''}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span>Ops Modulo (I / R)</span>
          <span className="font-mono-tabular text-right font-semibold text-ink-800">
            {formatNumberCompact(typedRow.iterModuloOps)} / {formatNumberCompact(typedRow.recModuloOps)}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Max Depth (I / R)</span>
          <span className="font-mono-tabular text-right font-semibold text-ink-800">
            {typedRow.iterMaxDepth} / {typedRow.recMaxDepth} frame
          </span>
        </div>
      </div>
    </div>
  )
}

export default function BenchmarkChart({
  rows,
  activeScenario,
  activeMode,
  timeUnit,
  busy,
  onRunFull,
  onRunAllScenarios,
}: BenchmarkChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('time')
  const [xScale, setXScale] = useState<XScale>('log')
  const [view, setView] = useState<ChartView>('active')
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches)
    setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const latest = rows[0]
  const displayScenario = latest?.scenario ?? activeScenario
  const displayMode = latest?.mode ?? activeMode

  const hasMultipleScenarios = useMemo(() => {
    const seen = new Set(rows.map((r) => r.scenario))
    return seen.size > 1
  }, [rows])

  // Data untuk tampilan Iteratif vs Rekursif (Skenario Aktif)
  const activeData = useMemo(() => {
    const map = new Map<number, BenchmarkRow>()
    for (const row of rows) {
      if (row.scenario === displayScenario && !map.has(row.n)) {
        map.set(row.n, row)
      }
    }
    return [...map.values()].sort((a, b) => a.n - b.n)
  }, [rows, displayScenario])

  // Data untuk tampilan perbandingan antar skenario (Best vs Average vs Worst)
  const scenarioComparisonData = useMemo(() => {
    const byN = new Map<number, Record<string, number>>()
    for (const row of rows) {
      let entry = byN.get(row.n)
      if (!entry) {
        entry = { n: row.n }
        byN.set(row.n, entry)
      }
      const iterVal =
        metric === 'time' ? row.iterativeMs : metric === 'modulo' ? row.iterModuloOps : row.iterRecursiveCalls
      const recVal =
        metric === 'time' ? row.recursiveMs : metric === 'modulo' ? row.recModuloOps : row.recRecursiveCalls

      const iterKey = `${row.scenario}_iter`
      const recKey = `${row.scenario}_rec`
      if (iterVal !== null && entry[iterKey] === undefined) entry[iterKey] = iterVal
      if (recVal !== null && entry[recKey] === undefined) entry[recKey] = recVal
    }
    return [...byN.values()].sort((a, b) => a.n - b.n)
  }, [rows, metric])

  const currentData = view === 'scenarios' ? scenarioComparisonData : activeData
  const maxN = currentData.length ? currentData[currentData.length - 1].n : 10000
  const logDomainMax = maxN <= 1 ? 10 : 'dataMax'
  const baseLogTicks = isMobile ? MOBILE_LOG_TICKS : LOG_TICKS
  const logTicks = baseLogTicks.filter((t) => t <= Math.max(10, maxN))

  const iterKey =
    metric === 'time' ? 'iterativeMs' : metric === 'modulo' ? 'iterModuloOps' : 'iterRecursiveCalls'
  const recKey =
    metric === 'time' ? 'recursiveMs' : metric === 'modulo' ? 'recModuloOps' : 'recRecursiveCalls'

  const yLabel =
    metric === 'time'
      ? 'Waktu (ms)'
      : metric === 'modulo'
        ? 'Operasi Modulo (%)'
        : 'Pemanggilan Rekursif'

  const scenarioLines: Array<{
    key: string
    name: string
    color: string
    dashed?: boolean
  }> = [
    { key: 'best_iter', name: 'Best · Iteratif', color: '#533afd' },
    { key: 'best_rec', name: 'Best · Rekursif', color: '#533afd', dashed: true },
    { key: 'average_iter', name: 'Avg · Iteratif', color: '#0d253d' },
    { key: 'average_rec', name: 'Avg · Rekursif', color: '#0d253d', dashed: true },
    { key: 'worst_iter', name: 'Worst · Iteratif', color: '#9b6829' },
    { key: 'worst_rec', name: 'Worst · Rekursif', color: '#9b6829', dashed: true },
  ]

  return (
    <section className="panel flex min-w-0 flex-col justify-between p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base text-ink-900 sm:text-lg">
              Visualisasi Kurva Kompleksitas
            </h2>
            {latest && (
              <span className="rounded-full border border-ink-200 bg-ink-50 px-2.5 py-0.5 text-[11px] font-semibold text-ink-600">
                {view === 'scenarios'
                  ? 'Best vs Average vs Worst'
                  : SCENARIO_META[displayScenario].label}
              </span>
            )}
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            {latest
              ? metric === 'time'
                ? `Rata-rata ${latest.runs} sampel · ${latest.pureGcd ? 'Pure GCD Reduction' : 'GCD + Normalisasi Rasio'}`
                : metric === 'modulo'
                  ? 'Jumlah operasi sisa bagi (%) yang dieksekusi oleh masing-masing algoritma'
                  : 'Total pemanggilan fungsi rekursif (Divide & Conquer + Euclid)'
              : 'Jalankan uji atau Run Full Benchmark untuk menampilkan kurva N = 1..10.000'}
          </p>
        </div>

        {/* Switcher Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode */}
          <div className="inline-flex rounded-md bg-ink-100 p-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setView('active')}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 transition-all ${
                view === 'active' ? 'bg-white text-ink-900' : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              I vs R
            </button>
            <button
              type="button"
              onClick={() => {
                if (!hasMultipleScenarios && !busy) {
                  onRunAllScenarios()
                }
                setView('scenarios')
              }}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
                view === 'scenarios' ? 'bg-white text-ink-900' : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              <LayersIcon className="size-3" />
              Semua Skenario
            </button>
          </div>

          {/* X Scale */}
          <div className="inline-flex rounded-md bg-ink-100 p-1 text-[11px] font-semibold">
            {(['log', 'linear'] as XScale[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setXScale(s)}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 transition-all ${
                  xScale === s ? 'bg-white text-ink-900' : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Tabs + Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-3">
        <div className="grid w-full grid-cols-3 gap-1 rounded-md border border-ink-200/80 bg-ink-50 p-1 text-[11px] font-semibold sm:inline-flex sm:w-auto sm:text-xs">
          {(
            [
              ['time', 'Waktu Eksekusi'],
              ['modulo', 'Operasi Modulo (%)'],
              ['calls', 'Panggilan Rekursif'],
            ] as Array<[ChartMetric, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMetric(key)}
              className={`min-h-[34px] rounded-lg px-2 py-1.5 text-center leading-tight transition-all sm:min-h-0 sm:px-3 sm:py-1 ${
                metric === key
                  ? 'bg-ink-900 text-white'
                  : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {view === 'active' && latest && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold">
            {displayMode !== 'recursive' && (
              <span className="inline-flex items-center gap-1.5 text-iter-700">
                <span className="size-2.5 shrink-0 rounded-full bg-iter-600" />
                Iteratif
              </span>
            )}
            {displayMode !== 'iterative' && (
              <span className="inline-flex items-center gap-1.5 text-rec-700">
                <span className="size-2.5 shrink-0 rounded-full bg-rec-600" />
                Rekursif
              </span>
            )}
          </div>
        )}
        {view === 'scenarios' && currentData.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold">
            {scenarioLines
              .filter((line) => scenarioComparisonData.some((d) => d[line.key] !== undefined))
              .map((line) => (
                <span key={line.key} className="inline-flex items-center gap-1.5 text-ink-700">
                  <span
                    className="inline-block h-0 w-4 shrink-0"
                    style={{
                      borderBottom: `2px ${line.dashed ? 'dashed' : 'solid'} ${line.color}`,
                    }}
                  />
                  {line.name}
                </span>
              ))}
          </div>
        )}
      </div>

      {/* Compact Y-axis label on mobile to prevent tick/label overlap */}
      {currentData.length > 0 && isMobile && (
        <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-ink-500">
          <span>Sumbu Y: {yLabel}</span>
          <span>Skala X: {xScale === 'log' ? 'Log' : 'Linear'}</span>
        </div>
      )}

      {/* Chart Area */}
      <div className="mt-2 h-[260px] w-full text-xs sm:mt-4 sm:h-[320px] lg:h-[340px]">
        {currentData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={currentData}
              margin={
                isMobile
                  ? { top: 8, right: 12, bottom: 22, left: 0 }
                  : { top: 12, right: 20, bottom: 26, left: 14 }
              }
            >
              <CartesianGrid stroke="#e3e8ee" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="n"
                type="number"
                scale={xScale}
                domain={xScale === 'log' ? [1, logDomainMax] : [0, maxN <= 1 ? 10 : 'dataMax']}
                ticks={xScale === 'log' && logTicks.length > 1 ? logTicks : undefined}
                allowDataOverflow
                tickFormatter={(v: number) => (isMobile ? formatCompactAxisTick(v) : formatN(v))}
                stroke="#64748d"
                tick={{ fontSize: isMobile ? 10 : 11 }}
                tickLine={false}
                axisLine={{ stroke: '#c9d3df' }}
                minTickGap={isMobile ? 22 : 18}
                label={{
                  value: isMobile
                    ? `Ukuran Input N`
                    : `Ukuran Input N (${xScale === 'log' ? 'Skala Logaritmik' : 'Skala Linear'})`,
                  position: 'bottom',
                  offset: isMobile ? 6 : 10,
                  fill: '#64748d',
                  fontSize: isMobile ? 10 : 11,
                }}
              />
              <YAxis
                stroke="#64748d"
                tick={{ fontSize: isMobile ? 10 : 11 }}
                tickLine={false}
                axisLine={false}
                width={isMobile ? 46 : 70}
                tickFormatter={(v: number) =>
                  metric === 'time'
                    ? v < 0.01 && v > 0
                      ? v.toFixed(isMobile ? 3 : 4)
                      : v < 1
                        ? v.toFixed(isMobile ? 2 : 3)
                        : v.toFixed(isMobile ? 1 : 2)
                    : isMobile
                      ? formatCompactAxisTick(v)
                      : formatNumberCompact(v)
                }
                label={
                  isMobile
                    ? undefined
                    : {
                        value: yLabel,
                        angle: -90,
                        position: 'insideLeft',
                        style: { textAnchor: 'middle' },
                        dx: -8,
                        fill: '#64748d',
                        fontSize: 11,
                      }
                }
              />
              <Tooltip
                allowEscapeViewBox={{ x: false, y: false }}
                wrapperStyle={{ zIndex: 20, maxWidth: 'calc(100vw - 32px)' }}
                content={<CustomTooltip metric={metric} timeUnit={timeUnit} view={view} />}
              />

              {view === 'active' ? (
                <>
                  {displayMode !== 'recursive' && (
                    <Line
                      type="monotone"
                      dataKey={iterKey}
                      name="Iteratif"
                      stroke="#533afd"
                      strokeWidth={2.5}
                      dot={{ r: isMobile ? 3 : 4, strokeWidth: 2, fill: '#fff' }}
                      activeDot={{ r: isMobile ? 5 : 6 }}
                      isAnimationActive={false}
                      connectNulls
                    />
                  )}
                  {displayMode !== 'iterative' && (
                    <Line
                      type="monotone"
                      dataKey={recKey}
                      name="Rekursif"
                      stroke="#ea2261"
                      strokeWidth={2.5}
                      dot={{ r: isMobile ? 3 : 4, strokeWidth: 2, fill: '#fff' }}
                      activeDot={{ r: isMobile ? 5 : 6 }}
                      isAnimationActive={false}
                      connectNulls
                    />
                  )}
                </>
              ) : (
                scenarioLines
                  .filter((line) =>
                    scenarioComparisonData.some((d) => d[line.key] !== undefined),
                  )
                  .map((line) => (
                    <Line
                      key={line.key}
                      type="monotone"
                      dataKey={line.key}
                      name={line.name}
                      stroke={line.color}
                      strokeWidth={2.2}
                      strokeDasharray={line.dashed ? '5 4' : undefined}
                      dot={{ r: isMobile ? 2.5 : 3.5, fill: '#fff', strokeWidth: 2 }}
                      activeDot={{ r: isMobile ? 4.5 : 5.5 }}
                      isAnimationActive={false}
                      connectNulls
                    />
                  ))
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-ink-300 bg-ink-50/80 p-5 text-center sm:p-6">
            <div className="mb-3 grid size-11 place-items-center rounded-lg bg-iter-50 text-iter-600 ring-1 ring-iter-200/70 sm:size-12">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth={1.8}>
                <path d="M3 3v18h18" />
                <path d="m7 15 4-4 4 3 5-7" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-ink-800">Belum ada data grafik</h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-500">
              Klik tombol di bawah untuk menjalankan benchmark lengkap pada 10 ukuran input (N = 1 hingga 10.000) secara otomatis.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={onRunFull}
              className="action mt-4 bg-iter-600 px-4 py-2 text-xs text-white hover:bg-iter-700"
            >
              <BoltIcon className="size-3.5" />
              Run Full Benchmark Sekarang
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
