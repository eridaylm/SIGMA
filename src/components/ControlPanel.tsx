import { useState } from 'react'
import { BoltIcon, ChevronDownIcon, LayersIcon, PlayIcon, ShuffleIcon } from './Icons'
import {
  formatN,
  MODE_META,
  SCENARIO_META,
  type TimeUnit,
} from '../types/benchmark'
import type { Mode, Scenario } from '../utils/sigmaAlgorithm'

const PRESET_SIZES = [
  { value: 1, label: '1' },
  { value: 100, label: '100' },
  { value: 1000, label: '1K' },
  { value: 5000, label: '5K' },
  { value: 10000, label: '10K' },
]

interface ControlPanelProps {
  mode: Mode
  setMode: (mode: Mode) => void
  scenario: Scenario
  setScenario: (scenario: Scenario) => void
  inputValue: string
  setInputValue: (val: string) => void
  clampInput: (val: string) => number
  seed: number
  onRandomizeSeed: () => void
  pureGcd: boolean
  setPureGcd: (val: boolean) => void
  earlyExit: boolean
  setEarlyExit: (val: boolean) => void
  timeUnit: TimeUnit
  setTimeUnit: (unit: TimeUnit) => void
  busy: boolean
  progress: { current: number; total: number; n: number; label: string } | null
  onRunSingle: () => void
  onRunFull: () => void
  onRunAllScenarios: () => void
}

export default function ControlPanel({
  mode,
  setMode,
  scenario,
  setScenario,
  inputValue,
  setInputValue,
  clampInput,
  seed,
  onRandomizeSeed,
  pureGcd,
  setPureGcd,
  earlyExit,
  setEarlyExit,
  timeUnit,
  setTimeUnit,
  busy,
  progress,
  onRunSingle,
  onRunFull,
  onRunAllScenarios,
}: ControlPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const numericN = clampInput(inputValue)
  const progressPct = progress ? Math.round((progress.current / progress.total) * 100) : 0

  return (
    <form
      className="panel flex min-w-0 flex-col justify-between p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault()
        onRunSingle()
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base text-ink-900">Panel Kontrol</h2>
          <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">
            N: 1–10.000
          </span>
        </div>

        <fieldset disabled={busy} className="min-w-0 space-y-4">
          {/* Mode Algoritma (Segmented Control) */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink-700">
              Mode Algoritma
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-md bg-ink-100 p-1" role="radiogroup" aria-label="Mode algoritma">
              {(['both', 'iterative', 'recursive'] as Mode[]).map((m) => {
                const active = mode === m
                const activeStyle =
                  m === 'iterative'
                    ? 'bg-white text-iter-700 ring-1 ring-iter-200'
                    : m === 'recursive'
                      ? 'bg-white text-rec-700 ring-1 ring-rec-200'
                      : 'bg-white text-ink-900 ring-1 ring-ink-200'
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setMode(m)}
                    className={`min-h-[38px] rounded-lg px-1.5 py-2 text-xs font-semibold transition-all sm:min-h-[34px] sm:px-2 sm:py-1.5 ${
                      active ? activeStyle : 'text-ink-600 hover:text-ink-900'
                    }`}
                  >
                    {MODE_META[m].shortLabel}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Skenario Uji (Pill Cards) */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-semibold text-ink-700">Skenario Uji</span>
              <span className="font-mono-tabular text-[11px] text-ink-400">
                {scenario === 'average' ? `Seed ${seed}` : SCENARIO_META[scenario].shortLabel}
              </span>
            </div>
            <div className="space-y-1.5" role="radiogroup" aria-label="Skenario uji">
              {(['best', 'average', 'worst'] as Scenario[]).map((s) => {
                const active = scenario === s
                const meta = SCENARIO_META[s]
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setScenario(s)}
                    className={`w-full rounded-md border px-3 py-2.5 text-left transition-all ${
                      active
                        ? 'border-iter-600 bg-iter-50/70 ring-1 ring-iter-600/20'
                        : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${active ? 'text-iter-900' : 'text-ink-800'}`}>
                        {meta.label}
                      </span>
                      <span
                        className={`size-2 shrink-0 rounded-full ${
                          active ? 'bg-iter-600' : 'bg-ink-200'
                        }`}
                      />
                    </div>
                    <p className="mt-0.5 break-words text-[11px] leading-snug text-ink-500">
                      {meta.subtitle}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Input Size N */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="input-n" className="text-xs font-semibold text-ink-700">
                Ukuran Input (N)
              </label>
              <input
                id="input-n"
                type="number"
                inputMode="numeric"
                min={1}
                max={10000}
                required
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onBlur={() => setInputValue(String(clampInput(inputValue)))}
                className="field font-mono-tabular w-24 py-1 text-right text-sm font-semibold"
              />
            </div>
            <div className="py-1.5">
              <input
                type="range"
                aria-label="Slider ukuran input N"
                className="h-2 w-full accent-iter-600"
                min={1}
                max={10000}
                value={numericN}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>
            <div className="mt-1 grid grid-cols-5 gap-1.5">
              {PRESET_SIZES.map((preset) => {
                const isSelected = numericN === preset.value
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setInputValue(String(preset.value))}
                    className={`font-mono-tabular min-h-[36px] rounded-lg border px-1.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[32px] ${
                      isSelected
                        ? 'border-iter-600 bg-iter-600 text-white'
                        : 'border-ink-200 bg-ink-50 text-ink-600 hover:bg-ink-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Accordion Opsi Lanjutan */}
          <div className="rounded-md border border-ink-200/90 bg-ink-50/70">
            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              aria-expanded={advancedOpen}
              className="flex min-h-[42px] w-full items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-ink-700"
            >
              <span>Opsi Lanjutan &amp; Seed</span>
              <ChevronDownIcon
                className={`size-4 text-ink-500 transition-transform duration-200 ${
                  advancedOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {advancedOpen && (
              <div className="space-y-2.5 border-t border-ink-200/80 px-3 py-3 text-xs">
                <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-ink-800">Pengukuran Murni GCD</span>
                    <span className="block break-words text-[11px] text-ink-500">
                      Kecualikan alokasi array rasio (<code className="font-mono">simplify</code>)
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={pureGcd}
                    onChange={(e) => setPureGcd(e.target.checked)}
                    className="size-4 shrink-0 accent-iter-600"
                  />
                </label>

                <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-ink-800">Optimasi Early Exit</span>
                    <span className="block break-words text-[11px] text-ink-500">
                      Berhenti lebih awal jika <code className="font-mono">gcd === 1</code>
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={earlyExit}
                    onChange={(e) => setEarlyExit(e.target.checked)}
                    className="size-4 shrink-0 accent-iter-600"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <span className="font-semibold text-ink-800">Satuan Waktu</span>
                  <div className="inline-flex rounded-lg border border-ink-200 bg-white p-0.5">
                    {(['auto', 'ms'] as TimeUnit[]).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setTimeUnit(u)}
                        className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                          timeUnit === u
                            ? 'bg-ink-900 text-white'
                            : 'text-ink-600 hover:text-ink-900'
                        }`}
                      >
                        {u === 'auto' ? 'Auto (µs/ms)' : 'ms'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-200/70 pt-2.5">
                  <div className="min-w-0">
                    <span className="block font-semibold text-ink-800">Seed Average Case</span>
                    <span className="font-mono-tabular text-[11px] text-ink-500">{seed}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onRandomizeSeed}
                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-700 hover:bg-ink-100"
                  >
                    <ShuffleIcon />
                    Acak Seed
                  </button>
                </div>
              </div>
            )}
          </div>
        </fieldset>
      </div>

      {/* Action Buttons & Progress */}
      <div className="mt-5 space-y-2">
        {busy && progress && (
          <div className="rounded-md border border-iter-200 bg-iter-50/70 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-iter-900">
              <span>{progress.label}</span>
              <span className="font-mono-tabular">
                {progress.current}/{progress.total} · N = {formatN(progress.n)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-iter-200/70">
              <div
                className="h-full rounded-full bg-iter-600 transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="action w-full bg-ink-900 text-center leading-snug text-white hover:bg-ink-800"
        >
          <PlayIcon className="size-3.5 fill-current" />
          <span>{busy ? 'Sedang Mengukur…' : `Jalankan Uji (N = ${formatN(numericN)})`}</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onRunFull}
          className="action w-full border border-iter-600 bg-iter-50/60 text-center leading-snug text-iter-800 hover:bg-iter-100/70"
        >
          <BoltIcon className="size-4" />
          <span>Run Full Benchmark (1–10.000)</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onRunAllScenarios}
          className="action w-full border border-ink-200 bg-white text-center leading-snug text-ink-700 hover:bg-ink-50"
        >
          <LayersIcon className="size-4" />
          <span>Uji Semua Skenario (B / A / W)</span>
        </button>
      </div>
    </form>
  )
}
