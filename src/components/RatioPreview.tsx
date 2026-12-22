import { CheckCircleIcon } from './Icons'
import { formatN, formatNumberCompact, SCENARIO_META, type BenchmarkRow } from '../types/benchmark'

interface RatioPreviewProps {
  latest: BenchmarkRow | undefined
}

export default function RatioPreview({ latest }: RatioPreviewProps) {
  return (
    <section className="panel p-4 sm:p-5" aria-live="polite">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="text-sm text-ink-900 sm:text-base">
            Preview Penyederhanaan Rasio Jarak
          </h2>
          {latest && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                latest.consistent
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              <CheckCircleIcon className="size-3.5" />
              {latest.consistent ? 'Iteratif = Rekursif' : 'Mismatch'}
            </span>
          )}
        </div>
        <span className="break-words text-xs text-ink-500">
          {latest
            ? `${SCENARIO_META[latest.scenario].label} · ${Math.min(5, latest.n)} dari ${formatN(latest.n)} ruas pertama`
            : 'Jalankan pengujian untuk melihat sampel rasio'}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
        <div className="panel-subtle min-w-0 px-3.5 py-3 sm:px-4">
          <p className="caption">Jarak Awal (5 ruas pertama, m)</p>
          <p className="font-mono-tabular mt-1 break-words text-sm font-semibold text-ink-800 sm:text-base">
            {latest?.initialPreview || '—'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 md:flex-col md:gap-1">
          <span className="text-xs font-medium text-ink-400">÷ FPB</span>
          <div className="rounded-md border border-ink-200 bg-ink-900 px-4 py-2 text-center text-white">
            <span className="block text-[11px] font-semibold text-ink-400">
              FPB
            </span>
            <span className="font-mono-tabular text-base font-semibold text-iter-400">
              {latest ? formatNumberCompact(latest.gcd) : '—'}
            </span>
          </div>
        </div>

        <div className="min-w-0 rounded-md border border-iter-200/80 bg-iter-50/80 px-3.5 py-3 text-iter-900 sm:px-4">
          <p className="caption text-iter-700">Rasio Skala Akhir</p>
          <p className="font-mono-tabular mt-1 break-words text-sm font-semibold sm:text-base">
            {latest?.finalPreview || '—'}
          </p>
        </div>
      </div>
    </section>
  )
}
