import { CheckCircleIcon } from './Icons'
import {
  formatDurationBadge,
  formatN,
  formatNumberCompact,
  SCENARIO_META,
  type BenchmarkRow,
  type TimeUnit,
} from '../types/benchmark'

interface HeroKpiStripProps {
  latest: BenchmarkRow | undefined
  timeUnit: TimeUnit
}

export default function HeroKpiStrip({ latest, timeUnit }: HeroKpiStripProps) {
  const winnerLabel = !latest
    ? 'Menunggu Uji'
    : latest.winner === 'iterative'
      ? 'Iteratif Unggul'
      : latest.winner === 'recursive'
        ? 'Rekursif Unggul'
        : latest.winner === 'tie'
          ? 'Seimbang'
          : latest.mode === 'iterative'
            ? 'Mode Iteratif'
            : 'Mode Rekursif'

  const winnerTone =
    latest?.winner === 'iterative'
      ? 'text-iter-700 bg-iter-50 border-iter-200'
      : latest?.winner === 'recursive'
        ? 'text-rec-700 bg-rec-50 border-rec-200'
        : 'text-ink-700 bg-ink-100 border-ink-200'

  return (
    <section id="benchmark" className="scroll-mt-28 space-y-4 md:scroll-mt-20">
      <div className="flex flex-col gap-2.5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight tracking-tight text-ink-900 sm:text-3xl">
            Analisis Kompleksitas Euclidean GCD
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-ink-600">
            Perbandingan performa algoritma penyederhanaan rasio jarak ruas jalan untuk penskalaan peta (Iteratif Sequential Fold vs Rekursif Divide &amp; Conquer).
          </p>
        </div>
        {latest && (
          <div className="flex shrink-0 items-center gap-2 self-start text-xs text-ink-500 md:self-auto">
            <span className="inline-flex flex-wrap items-center gap-x-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1 font-medium text-ink-700">
              <span>Uji terakhir:</span>
              <strong className="font-mono-tabular">N = {formatN(latest.n)}</strong>
              <span>· {SCENARIO_META[latest.scenario].shortLabel}</span>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Pemenang & Speedup */}
        <div className="panel flex min-w-0 flex-col justify-between p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="caption">Pemenang &amp; Speedup</span>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${winnerTone}`}>
              {winnerLabel}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={`font-mono-tabular font-normal tracking-tight text-ink-900 ${
                latest && !latest.speedup
                  ? 'text-xl sm:text-2xl'
                  : 'text-2xl sm:text-3xl'
              }`}
            >
              {latest?.speedup ? `${latest.speedup.toFixed(2)}×` : latest ? 'Mode Tunggal' : '—'}
            </span>
            {latest?.differenceMs !== null && latest?.differenceMs !== undefined && (
              <span className="font-mono-tabular text-xs text-ink-500">
                Δ {formatDurationBadge(latest.differenceMs, timeUnit)}
              </span>
            )}
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            {latest
              ? `I: ${formatDurationBadge(latest.iterativeMs, timeUnit)} · R: ${formatDurationBadge(latest.recursiveMs, timeUnit)}`
              : 'Jalankan uji atau benchmark penuh'}
          </p>
        </div>

        {/* KPI 2: Operasi Modulo */}
        <div className="panel flex min-w-0 flex-col justify-between p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="caption">Operasi Modulo (%)</span>
            <span className="text-[11px] font-medium text-ink-400">Instrumentasi</span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono-tabular">
            <span className="text-2xl font-normal tracking-tight text-iter-700 sm:text-[26px] xl:text-2xl">
              {latest ? formatNumberCompact(latest.iterModuloOps) : '—'}
            </span>
            <span className="text-xs font-semibold text-ink-400">vs</span>
            <span className="text-2xl font-normal tracking-tight text-rec-600 sm:text-[26px] xl:text-2xl">
              {latest ? formatNumberCompact(latest.recModuloOps) : '—'}
            </span>
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            {latest
              ? `Iteratif vs Rekursif (${latest.recRecursiveCalls ? `${formatNumberCompact(latest.recRecursiveCalls)} panggil` : 'N = 1'})`
              : 'Jumlah operasi sisa bagi (a % b)'}
          </p>
        </div>

        {/* KPI 3: Kedalaman Stack Maks */}
        <div className="panel flex min-w-0 flex-col justify-between p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="caption">Kedalaman Stack Maks</span>
            <span className="text-[11px] font-medium text-ink-400">Ruang Memori</span>
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono-tabular">
            <span className="text-2xl font-normal tracking-tight text-iter-700 sm:text-3xl">
              {latest ? `${latest.iterMaxDepth}` : '—'}
            </span>
            <span className="text-xs font-semibold text-ink-400">vs</span>
            <span className="text-2xl font-normal tracking-tight text-rec-600 sm:text-3xl">
              {latest ? `${latest.recMaxDepth}` : '—'}
            </span>
            {latest && <span className="text-xs font-medium text-ink-500">frame</span>}
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            Iteratif O(1) vs D&amp;C O(log N + log M)
          </p>
        </div>

        {/* KPI 4: FPB & Validasi */}
        <div className="panel flex min-w-0 flex-col justify-between p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="caption">FPB &amp; Validasi</span>
            {latest ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                  latest.consistent
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <CheckCircleIcon className="size-3" />
                {latest.consistent ? 'Konsisten' : 'Tidak Konsisten'}
              </span>
            ) : (
              <span className="text-[11px] font-medium text-ink-400">Verifikasi</span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="font-mono-tabular break-words text-2xl font-normal tracking-tight text-ink-900 sm:text-3xl">
              {latest ? `FPB = ${formatNumberCompact(latest.gcd)}` : '—'}
            </span>
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            {latest
              ? `${latest.pureGcd ? 'Pure GCD' : 'GCD + Rasio'}${latest.earlyExit ? ' · Early Exit' : ''} · Batch ${latest.batchSize}×`
              : 'Memastikan gcdIterative ≡ gcdRecursive'}
          </p>
        </div>
      </div>
    </section>
  )
}
