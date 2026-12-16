import { useState } from 'react'
import RoadScaleMap from './components/RoadScaleMap'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  benchmarkDistances, gcdIterative, gcdRecursive, generateDataset,
  type Mode, type Scenario,
} from './utils/sigmaAlgorithm'

const sizes = [10, 50, 100, 500, 1000, 2500, 5000, 10000]
const scenarios = { best: 'Best Case', average: 'Average Case', worst: 'Worst Case' }
const modes = { both: 'Bandingkan Keduanya', iterative: 'Iteratif', recursive: 'Rekursif' }
const formatN = (n: number) => n.toLocaleString('id-ID')
const time = (ms: number | null) => ms === null ? '—' : ms.toFixed(5)
const clamp = (value: string) => Math.max(10, Math.min(10000, Math.round(Number(value))))

function test(n: number, scenario: Scenario, mode: Mode) {
  const data = generateDataset(n, scenario)
  const { iterativeMs, recursiveMs } = benchmarkDistances(data, mode)
  const result = mode === 'recursive' ? gcdRecursive(data) : gcdIterative(data)
  const difference = iterativeMs === null || recursiveMs === null
    ? null : Math.abs(iterativeMs - recursiveMs)
  return {
    n, scenario, mode, iterativeMs, recursiveMs, difference, gcd: result.gcd,
    initial: data.slice(0, 5).join(' : '), final: result.ratios.slice(0, 5).join(' : '),
  }
}

type Row = ReturnType<typeof test>

function exportCsv(rows: Row[]) {
  const lines = ['N,Skenario,Iteratif (ms),Rekursif (ms),Selisih absolut (ms)',
    ...rows.map(r => [r.n, scenarios[r.scenario], r.iterativeMs, r.recursiveMs, r.difference].join(','))]
  const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'sigma-benchmark.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Chart({ rows }: { rows: Row[] }) {
  const last = rows[0]
  // Untuk setiap N tampilkan hasil terbaru dengan konfigurasi yang sama.
  const unique = new Map<number, Row>()
  for (const row of rows) {
    if (row.scenario === last.scenario && row.mode === last.mode && !unique.has(row.n)) {
      unique.set(row.n, row)
    }
  }
  const data = [...unique.values()].sort((a, b) => a.n - b.n)
  return (
    <section className="panel min-w-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Waktu eksekusi</h2>
          <p className="mt-1 text-xs text-slate-500">
            {last ? scenarios[last.scenario] + ' · Hasil terbaru per N' : 'Jalankan uji untuk melihat hasil'}
          </p>
        </div>
        <div className="flex gap-4 text-xs font-medium">
          {last?.mode !== 'recursive' && <span><span className="text-teal-600">●</span> Iteratif</span>}
          {last?.mode !== 'iterative' && <span><span className="text-indigo-600">●</span> Rekursif</span>}
        </div>
      </div>
      <div className="mt-6 h-72 text-xs">
        {last ? <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 23, bottom: 24, left: 18 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
            <XAxis dataKey="n" type="number" domain={[0, 'dataMax']} tickFormatter={formatN}
              stroke="#64748b" tickLine={false} axisLine={false} minTickGap={16}
              label={{ value: 'Ukuran Input (N)', position: 'bottom' }} />
            <YAxis stroke="#64748b" tickLine={false} axisLine={false} width={62}
              label={{ value: 'Execution Time (ms)', angle: -90, position: 'insideLeft', textAnchor: 'middle', dx: -14 }} />
            <Tooltip labelFormatter={n => 'N = ' + formatN(Number(n))}
              formatter={v => time(Number(v)) + ' ms'} />
            {last.mode !== 'recursive' && <Line dataKey="iterativeMs" name="Iteratif" stroke="#0d9488"
              strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={false} />}
            {last.mode !== 'iterative' && <Line dataKey="recursiveMs" name="Rekursif" stroke="#4f46e5"
              strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={false} />}
          </LineChart>
        </ResponsiveContainer> : <div className="grid h-full place-content-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-slate-500">
          <svg viewBox="0 0 48 40" className="mx-auto mb-3 w-12 fill-none stroke-teal-600" strokeWidth="2">
            <path d="M3 3v33h42M9 27l11-12 8 6L43 5" />
          </svg>
          Gunakan Run Full Benchmark untuk melihat kurva 8 ukuran input.
        </div>}
      </div>
    </section>
  )
}

export default function App() {
  const [mode, setMode] = useState<Mode>('both')
  const [scenario, setScenario] = useState<Scenario>('average')
  const [input, setInput] = useState('1000')
  const [rows, setRows] = useState<Row[]>([])
  const [busy, setBusy] = useState(false)
  const last = rows[0]

  async function run(full: boolean) {
    setBusy(true)
    try {
      const results: Row[] = []
      for (const n of full ? sizes : [clamp(input)]) {
        await new Promise(resolve => setTimeout(resolve, 0))
        results.push(test(n, scenario, mode))
      }
      setRows(previous => [...results.reverse(), ...previous])
    } finally {
      setBusy(false)
    }
  }

  return <>
    <header className="bg-[#10213c] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-4 sm:px-8">
        <span className="grid size-9 place-items-center rounded-xl bg-teal-400 text-2xl font-bold text-slate-900">Σ</span>
        <strong className="text-lg tracking-[.18em]">SIGMA</strong>
        <span className="ml-auto text-xs text-slate-300">Jaringan jalan · OpenStreetMap</span>
      </div>
    </header>
    <main className="mx-auto max-w-7xl space-y-5 px-5 py-8 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Analisis Algoritma Euclidean GCD</h1>
        <p className="mt-2 text-sm text-slate-600">Bandingkan waktu penyederhanaan rasio jarak antar titik jalan untuk penskalaan peta.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <form className="panel p-5" onSubmit={e => { e.preventDefault(); void run(false) }}>
          <h2 className="mb-4 text-lg font-bold">Panel kontrol</h2>
          <fieldset disabled={busy} className="space-y-4">
            <label className="block text-sm font-medium">Mode algoritma
              <select className="field mt-1.5 w-full" value={mode} onChange={e => setMode(e.target.value as Mode)}>
                {Object.entries(modes).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Skenario uji
              <select className="field mt-1.5 w-full" value={scenario} onChange={e => setScenario(e.target.value as Scenario)}>
                {Object.entries(scenarios).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select>
            </label>
            <div>
              <label className="flex items-center justify-between text-sm font-medium">Input Size (N)
                <input className="field w-24 text-right" type="number" min={10} max={10000} required
                  value={input} onChange={e => setInput(e.target.value)} onBlur={() => setInput(String(clamp(input)))} />
              </label>
              <input type="range" aria-label="Ukuran input" className="mt-2 w-full accent-teal-600"
                min={10} max={10000} value={clamp(input)} onChange={e => setInput(e.target.value)} />
              <div className="flex justify-between text-xs text-slate-500"><span>10</span><span>10.000</span></div>
            </div>
            <div className="space-y-2">
              <button className="action w-full bg-teal-700 text-white hover:bg-teal-800" type="submit">
                {busy ? 'Mengukur…' : '▶  Jalankan Uji'}
              </button>
              <button className="action w-full border border-teal-700 text-teal-800 hover:bg-teal-50" type="button"
                onClick={() => run(true)}>Run Full Benchmark</button>
            </div>
          </fieldset>
        </form>
        <Chart rows={rows} />
      </div>
      <section className="panel p-5" aria-live="polite">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Penyederhanaan rasio jarak</h2>
          <span className="text-xs text-slate-500">{last
            ? scenarios[last.scenario] + ' · 5 dari ' + formatN(last.n) + ' ruas pertama'
            : 'Belum ada hasil'}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr]">
          {[
            ['Jarak awal (m)', last?.initial],
            ['FPB semua ruas', last?.gcd],
            ['Rasio skala akhir', last?.final],
          ].map(([label, value], i) => <div key={label} className={'rounded-xl px-5 py-3 ' + (i === 2 ? 'bg-teal-50 text-teal-800' : 'bg-slate-50')}>
            <p className="caption">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{value ?? '—'}</p>
          </div>)}
        </div>
      </section>
      <RoadScaleMap />
      <section className="panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="font-bold">Riwayat pengujian</h2>
            <p className="mt-1 text-xs text-slate-500">Rata-rata 15 eksekusi · Waktu pembuatan data dikecualikan</p>
          </div>
          <button disabled={!rows.length || busy} className="action border border-slate-300 hover:bg-slate-50" onClick={() => exportCsv(rows)}>
            <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></svg>
            Export CSV
          </button>
        </div>
        <div className="max-h-96 overflow-auto">
          <table className="w-full text-right text-sm tabular-nums">
            <thead className="sticky top-0 bg-slate-100 text-xs text-slate-600">
              <tr><th className="text-left">N</th><th className="text-left">Skenario</th>
                <th className="text-teal-700">Iteratif (ms)</th><th className="text-indigo-700">Rekursif (ms)</th><th>Selisih absolut (ms)</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!last && <tr><td colSpan={5} className="text-center text-slate-500">Belum ada pengujian.</td></tr>}
              {rows.map((r, i) => <tr key={rows.length - i} className="hover:bg-slate-50">
                <td className="text-left font-semibold">{formatN(r.n)}</td><td className="text-left">{scenarios[r.scenario]}</td>
                <td>{time(r.iterativeMs)}</td><td>{time(r.recursiveMs)}</td><td>{time(r.difference)}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  </>
}
