import { useMemo, useState } from 'react'
import { DownloadIcon, TrashIcon } from './Icons'
import {
  formatMsCell,
  formatN,
  formatNumberCompact,
  MODE_META,
  SCENARIO_META,
  type BenchmarkRow,
  type TimeUnit,
} from '../types/benchmark'
import type { Scenario } from '../utils/sigmaAlgorithm'

interface ResultsTableProps {
  rows: BenchmarkRow[]
  timeUnit: TimeUnit
  busy: boolean
  onClear: () => void
}

type ScenarioFilter = 'all' | Scenario

function exportCsv(rows: BenchmarkRow[]) {
  const header = [
    'N',
    'Skenario',
    'Mode',
    'Pengukuran',
    'Early Exit',
    'Batch Size',
    'Runs',
    'Iteratif Mean (ms)',
    'Rekursif Mean (ms)',
    'Iteratif Median (ms)',
    'Rekursif Median (ms)',
    'Selisih Absolut (ms)',
    'Pemenang',
    'Speedup (x)',
    'Ops Modulo Iteratif',
    'Ops Modulo Rekursif',
    'Panggilan Rekursif',
    'Max Depth Iteratif',
    'Max Depth Rekursif',
    'FPB',
    'Konsisten',
  ]

  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.n,
        SCENARIO_META[r.scenario].label,
        MODE_META[r.mode].label,
        r.pureGcd ? 'Pure GCD' : 'GCD + Rasio',
        r.earlyExit ? 'Ya' : 'Tidak',
        r.batchSize,
        r.runs,
        r.iterativeMs !== null ? r.iterativeMs.toFixed(6) : '',
        r.recursiveMs !== null ? r.recursiveMs.toFixed(6) : '',
        r.iterativeMedianMs !== null ? r.iterativeMedianMs.toFixed(6) : '',
        r.recursiveMedianMs !== null ? r.recursiveMedianMs.toFixed(6) : '',
        r.differenceMs !== null ? r.differenceMs.toFixed(6) : '',
        r.winner ?? '',
        r.speedup !== null ? r.speedup.toFixed(3) : '',
        r.iterModuloOps,
        r.recModuloOps,
        r.recRecursiveCalls,
        r.iterMaxDepth,
        r.recMaxDepth,
        r.gcd,
        r.consistent ? 'Ya' : 'Tidak',
      ].join(','),
    ),
  ]

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'sigma-benchmark-aka.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function ResultsTable({
  rows,
  timeUnit,
  busy,
  onClear,
}: ResultsTableProps) {
  const [filter, setFilter] = useState<ScenarioFilter>('all')

  const filteredRows = useMemo(
    () => (filter === 'all' ? rows : rows.filter((r) => r.scenario === filter)),
    [rows, filter],
  )

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className="text-base text-ink-900">Riwayat Pengujian</h2>
          <p className="mt-0.5 break-words text-xs text-ink-500">
            JIT warmup + adaptive batching (15 sampel) · Waktu generasi dataset dikecualikan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scenario Filter */}
          <div className="inline-flex rounded-md bg-ink-100 p-1 text-xs font-semibold">
            {(
              [
                ['all', 'Semua'],
                ['best', 'Best'],
                ['average', 'Avg'],
                ['worst', 'Worst'],
              ] as Array<[ScenarioFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[34px] rounded-lg px-2.5 py-1 transition-all sm:min-h-0 ${
                  filter === key
                    ? 'bg-white text-ink-900'
                    : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!filteredRows.length || busy}
            onClick={() => exportCsv(filteredRows)}
            className="action border border-ink-200 bg-white px-3.5 py-2 text-xs text-ink-700 hover:bg-ink-50"
          >
            <DownloadIcon className="size-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            disabled={!rows.length || busy}
            onClick={onClear}
            className="action border border-ink-200 bg-white px-3 py-2 text-xs text-rose-600 hover:border-rose-200 hover:bg-rose-50"
          >
            <TrashIcon className="size-3.5" />
            Hapus
          </button>
        </div>
      </div>

      {filteredRows.length > 0 && (
        <p className="border-b border-ink-100 bg-ink-50/70 px-4 py-1.5 text-[11px] text-ink-500 sm:hidden">
          Geser tabel ke samping untuk melihat seluruh kolom metrik →
        </p>
      )}

      <div className="max-h-[420px] w-full overflow-x-auto overflow-y-auto [-webkit-overflow-scrolling:touch]">
        <table className="font-mono-tabular w-full text-right text-xs sm:text-sm">
          <thead className="sticky top-0 z-10 border-b border-ink-200 bg-ink-50/95 text-[11px] text-ink-600">
            <tr>
              <th className="text-left font-sans">N</th>
              <th className="text-left font-sans">Skenario</th>
              <th className="text-left font-sans">Mode</th>
              <th className="font-sans text-iter-700">
                Iteratif ({timeUnit === 'auto' ? 'waktu' : 'ms'})
              </th>
              <th className="font-sans text-rec-700">
                Rekursif ({timeUnit === 'auto' ? 'waktu' : 'ms'})
              </th>
              <th className="font-sans">Selisih</th>
              <th className="text-left font-sans">Rasio / Pemenang</th>
              <th className="font-sans">Ops Modulo (I / R)</th>
              <th className="font-sans">Max Depth (I / R)</th>
              <th className="font-sans">FPB</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={10} className="whitespace-normal px-4 py-10 text-center font-sans text-sm text-ink-500">
                  {rows.length === 0
                    ? 'Belum ada data pengujian. Pilih konfigurasi di atas lalu klik Jalankan Uji.'
                    : 'Tidak ada hasil untuk filter skenario yang dipilih.'}
                </td>
              </tr>
            ) : (
              filteredRows.map((r) => {
                const winnerBadge =
                  r.winner === 'iterative' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-iter-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-iter-700 ring-1 ring-iter-200/70">
                      Iteratif {r.speedup ? `${r.speedup.toFixed(2)}×` : ''}
                    </span>
                  ) : r.winner === 'recursive' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rec-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-rec-700 ring-1 ring-rec-200/70">
                      Rekursif {r.speedup ? `${r.speedup.toFixed(2)}×` : ''}
                    </span>
                  ) : r.winner === 'tie' ? (
                    <span className="rounded-full bg-ink-100 px-2 py-0.5 font-sans text-[11px] font-semibold text-ink-600">
                      Seimbang
                    </span>
                  ) : (
                    <span className="font-sans text-xs text-ink-400">—</span>
                  )

                return (
                  <tr key={r.id} className="transition-colors hover:bg-ink-50/80">
                    <td className="text-left font-semibold text-ink-900">{formatN(r.n)}</td>
                    <td className="text-left font-sans text-xs font-medium text-ink-700">
                      {SCENARIO_META[r.scenario].shortLabel}
                    </td>
                    <td className="text-left font-sans text-xs text-ink-500">
                      {MODE_META[r.mode].shortLabel}
                    </td>
                    <td className="font-medium text-iter-700">
                      {formatMsCell(r.iterativeMs, timeUnit)}
                    </td>
                    <td className="font-medium text-rec-700">
                      {formatMsCell(r.recursiveMs, timeUnit)}
                    </td>
                    <td className="text-ink-600">
                      {formatMsCell(r.differenceMs, timeUnit)}
                    </td>
                    <td className="text-left">{winnerBadge}</td>
                    <td className="text-ink-700">
                      <span className="text-iter-700">{formatNumberCompact(r.iterModuloOps)}</span>
                      <span className="mx-1 text-ink-300">/</span>
                      <span className="text-rec-700">{formatNumberCompact(r.recModuloOps)}</span>
                    </td>
                    <td className="text-ink-700">
                      <span className="text-iter-700">{r.iterMaxDepth}</span>
                      <span className="mx-1 text-ink-300">/</span>
                      <span className="text-rec-700">{r.recMaxDepth}</span>
                    </td>
                    <td className="font-semibold text-ink-900">
                      {formatNumberCompact(r.gcd)}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
