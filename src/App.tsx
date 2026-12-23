import { useRef, useState } from 'react'
import BenchmarkChart from './components/BenchmarkChart'
import ComplexityOverview from './components/ComplexityOverview'
import ControlPanel from './components/ControlPanel'
import ErrorBoundary from './components/ErrorBoundary'
import HeroKpiStrip from './components/HeroKpiStrip'
import RatioPreview from './components/RatioPreview'
import ResultsTable from './components/ResultsTable'
import RoadScaleMap from './components/RoadScaleMap'
import TopNav from './components/TopNav'
import { SCENARIO_META, type BenchmarkRow, type TimeUnit } from './types/benchmark'
import {
  benchmarkDistances,
  DEFAULT_SEED,
  FULL_BENCHMARK_SIZES,
  generateDataset,
  profileAlgorithms,
  type Mode,
  type Scenario,
} from './utils/sigmaAlgorithm'

function clampInput(value: string): number {
  const parsed = Math.round(Number(value))
  if (!Number.isFinite(parsed) || parsed < 1) return 1
  if (parsed > 10000) return 10000
  return parsed
}

function computeComparison(iterMs: number | null, recMs: number | null): {
  differenceMs: number | null
  speedup: number | null
  winner: BenchmarkRow['winner']
} {
  if (iterMs === null || recMs === null) {
    return { differenceMs: null, speedup: null, winner: null }
  }
  const differenceMs = Math.abs(iterMs - recMs)
  const minTime = Math.min(iterMs, recMs)
  const maxTime = Math.max(iterMs, recMs)
  const speedup = minTime > 0 ? maxTime / minTime : 1
  const winner: BenchmarkRow['winner'] =
    speedup < 1.03 ? 'tie' : iterMs < recMs ? 'iterative' : 'recursive'
  return { differenceMs, speedup, winner }
}

export default function App() {
  const [mode, setMode] = useState<Mode>('both')
  const [scenario, setScenario] = useState<Scenario>('average')
  const [inputValue, setInputValue] = useState('1000')
  const [seed, setSeed] = useState(DEFAULT_SEED)
  const [pureGcd, setPureGcd] = useState(true)
  const [earlyExit, setEarlyExit] = useState(false)
  const [timeUnit, setTimeUnit] = useState<TimeUnit>('auto')
  const [rows, setRows] = useState<BenchmarkRow[]>([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{
    current: number
    total: number
    n: number
    label: string
  } | null>(null)
  const nextId = useRef(1)

  const latest = rows[0]

  function runSingleMeasurement(n: number, targetScenario: Scenario, targetMode: Mode): BenchmarkRow {
    const data = generateDataset(n, targetScenario, seed)
    const bench = benchmarkDistances(data, targetMode, { pureGcd, earlyExit })
    const prof = profileAlgorithms(data, { earlyExit })
    const comparison = computeComparison(bench.iterativeMs, bench.recursiveMs)
    const previewCount = Math.min(5, data.length)

    return {
      id: nextId.current++,
      n,
      scenario: targetScenario,
      mode: targetMode,
      iterativeMs: bench.iterativeMs,
      recursiveMs: bench.recursiveMs,
      iterativeMedianMs: bench.iterativeMedianMs,
      recursiveMedianMs: bench.recursiveMedianMs,
      differenceMs: comparison.differenceMs,
      speedup: comparison.speedup,
      winner: comparison.winner,
      gcd: prof.iterative.gcd,
      consistent: prof.consistent,
      iterModuloOps: prof.iterative.moduloOps,
      recModuloOps: prof.recursive.moduloOps,
      iterRecursiveCalls: prof.iterative.recursiveCalls,
      recRecursiveCalls: prof.recursive.recursiveCalls,
      iterMaxDepth: prof.iterative.maxStackDepth,
      recMaxDepth: prof.recursive.maxStackDepth,
      pureGcd: bench.pureGcd,
      earlyExit: bench.earlyExit,
      batchSize: bench.batchSize,
      runs: bench.runs,
      seed,
      initialPreview: data.slice(0, previewCount).join(' : '),
      finalPreview: prof.iterative.ratios.slice(0, previewCount).join(' : '),
    }
  }

  async function executeTasks(tasks: Array<{ n: number; scenario: Scenario }>, label: string) {
    if (busy) return
    setBusy(true)
    try {
      const results: BenchmarkRow[] = []
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i]
        setProgress({
          current: i + 1,
          total: tasks.length,
          n: task.n,
          label: `${label} (${SCENARIO_META[task.scenario].shortLabel})`,
        })
        await new Promise((resolve) => setTimeout(resolve, 0))
        results.push(runSingleMeasurement(task.n, task.scenario, mode))
      }
      setRows((prev) => [...results.reverse(), ...prev])
    } finally {
      setProgress(null)
      setBusy(false)
    }
  }

  const handleRunSingle = () => {
    const n = clampInput(inputValue)
    setInputValue(String(n))
    void executeTasks([{ n, scenario }], 'Uji Tunggal')
  }

  const handleRunFull = () => {
    const tasks = FULL_BENCHMARK_SIZES.map((n) => ({ n, scenario }))
    void executeTasks(tasks, 'Full Benchmark')
  }

  const handleRunAllScenarios = () => {
    const scenariosToRun: Scenario[] = ['best', 'average', 'worst']
    const tasks = scenariosToRun.flatMap((s) =>
      FULL_BENCHMARK_SIZES.map((n) => ({ n, scenario: s })),
    )
    void executeTasks(tasks, 'Semua Skenario')
  }

  const handleRandomizeSeed = () => {
    setSeed(Math.floor(10_000_000 + Math.random() * 89_999_999))
  }

  const progressText = progress
    ? `${progress.current}/${progress.total} · N = ${progress.n.toLocaleString('id-ID')}`
    : null

  return (
    <div className="min-h-screen overflow-x-clip">
      <TopNav busy={busy} progressText={progressText} />

      <main className="mx-auto w-full max-w-7xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        <HeroKpiStrip latest={latest} timeUnit={timeUnit} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
          <ControlPanel
            mode={mode}
            setMode={setMode}
            scenario={scenario}
            setScenario={setScenario}
            inputValue={inputValue}
            setInputValue={setInputValue}
            clampInput={clampInput}
            seed={seed}
            onRandomizeSeed={handleRandomizeSeed}
            pureGcd={pureGcd}
            setPureGcd={setPureGcd}
            earlyExit={earlyExit}
            setEarlyExit={setEarlyExit}
            timeUnit={timeUnit}
            setTimeUnit={setTimeUnit}
            busy={busy}
            progress={progress}
            onRunSingle={handleRunSingle}
            onRunFull={handleRunFull}
            onRunAllScenarios={handleRunAllScenarios}
          />

          <BenchmarkChart
            rows={rows}
            activeScenario={scenario}
            activeMode={mode}
            timeUnit={timeUnit}
            busy={busy}
            onRunFull={handleRunFull}
            onRunAllScenarios={handleRunAllScenarios}
          />
        </div>

        <RatioPreview latest={latest} />

        <ResultsTable
          rows={rows}
          timeUnit={timeUnit}
          busy={busy}
          onClear={() => setRows([])}
        />

        <ErrorBoundary label="Peta studi kasus">
          <RoadScaleMap />
        </ErrorBoundary>

        <ComplexityOverview />
      </main>

      <footer className="border-t border-ink-200/80 bg-white/60 py-5 text-center text-xs leading-relaxed text-ink-500">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <strong className="font-semibold text-ink-700">SIGMA</strong> · Tugas Besar Analisis Kompleksitas Algoritma (AKA) Semester Ganjil 2026/2027
        </div>
      </footer>
    </div>
  )
}
