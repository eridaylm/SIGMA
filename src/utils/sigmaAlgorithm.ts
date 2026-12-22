export interface Coordinate {
  lat: number
  lng: number
}

export type Scenario = 'best' | 'average' | 'worst'
export type Mode = 'iterative' | 'recursive' | 'both'

export interface ScaleResult {
  gcd: number
  ratios: number[]
}

export interface BenchmarkOptions {
  /** Hitung hanya inti algoritma FPB tanpa alokasi array rasio (default: true). */
  pureGcd?: boolean
  /** Hentikan iterasi/rekursi lebih awal saat FPB mencapai 1 (default: false). */
  earlyExit?: boolean
  /** Jumlah sampel pengukuran setelah warmup (default: 15). */
  runs?: number
}

export interface BenchmarkResult {
  runs: number
  batchSize: number
  pureGcd: boolean
  earlyExit: boolean
  iterativeMs: number | null
  recursiveMs: number | null
  iterativeMedianMs: number | null
  recursiveMedianMs: number | null
}

export interface AlgorithmMetrics {
  gcd: number
  ratios: number[]
  moduloOps: number
  recursiveCalls: number
  maxStackDepth: number
}

export interface ProfileResult {
  iterative: AlgorithmMetrics
  recursive: AlgorithmMetrics
  consistent: boolean
}

export const DEFAULT_SEED = 20262027
export const FULL_BENCHMARK_SIZES = [1, 10, 20, 50, 100, 500, 1000, 2500, 5000, 10000] as const

const RADIANS = Math.PI / 180

/** Jarak lingkaran besar dalam meter antara dua simpul jalan. */
export function haversine(a: Coordinate, b: Coordinate): number {
  const h = Math.sin((b.lat - a.lat) * RADIANS / 2) ** 2
    + Math.cos(a.lat * RADIANS) * Math.cos(b.lat * RADIANS)
    * Math.sin((b.lng - a.lng) * RADIANS / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))))
}

export function consecutiveDistances(points: readonly Coordinate[]): number[] {
  const distances: number[] = []
  for (let i = 1; i < points.length; i++) {
    distances.push(Math.round(haversine(points[i - 1], points[i])))
  }
  return distances
}

function validate(distances: readonly number[]): void {
  for (let i = 0; i < distances.length; i++) {
    const d = distances[i]
    if (!Number.isSafeInteger(d) || d < 0) {
      throw new RangeError('Jarak harus berupa bilangan bulat aman dan nonnegatif.')
    }
  }
}

function simplify(distances: readonly number[], gcdValue: number): ScaleResult {
  // Untuk array kosong atau semua jarak nol, pertahankan bentuk input.
  const ratios = new Array<number>(distances.length)
  if (gcdValue === 0) {
    ratios.fill(0)
  } else {
    for (let i = 0; i < distances.length; i++) {
      ratios[i] = distances[i] / gcdValue
    }
  }
  return { gcd: gcdValue, ratios }
}

function gcdPairIterative(a: number, b: number): number {
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function gcdOnlyIterative(distances: readonly number[], earlyExit = false): number {
  if (distances.length === 0) return 0
  let a = distances[0]
  if (earlyExit && a === 1) return 1
  for (let i = 1; i < distances.length; i++) {
    a = gcdPairIterative(a, distances[i])
    if (earlyExit && a === 1) break
  }
  return a
}

function gcdPairRecursive(a: number, b: number): number {
  return b === 0 ? a : gcdPairRecursive(b, a % b)
}

// Kedalaman O(log N + log M), dengan M dibatasi oleh Number.MAX_SAFE_INTEGER.
function divideGcd(
  distances: readonly number[],
  left: number,
  right: number,
  earlyExit: boolean,
): number {
  if (left > right) return 0
  if (left === right) return distances[left]
  const mid = left + Math.floor((right - left) / 2)
  const leftVal = divideGcd(distances, left, mid, earlyExit)
  if (earlyExit && leftVal === 1) return 1
  const rightVal = divideGcd(distances, mid + 1, right, earlyExit)
  return gcdPairRecursive(leftVal, rightVal)
}

function gcdOnlyRecursive(distances: readonly number[], earlyExit = false): number {
  return divideGcd(distances, 0, distances.length - 1, earlyExit)
}

export function gcdIterative(distances: readonly number[], earlyExit = false): ScaleResult {
  validate(distances)
  return simplify(distances, gcdOnlyIterative(distances, earlyExit))
}

export function gcdRecursive(distances: readonly number[], earlyExit = false): ScaleResult {
  validate(distances)
  return simplify(distances, gcdOnlyRecursive(distances, earlyExit))
}

/**
 * Instrumentasi operasi dasar untuk analisis kompleksitas tanpa memengaruhi
 * pengukuran waktu eksekusi murni di `benchmarkDistances`.
 */
export function profileAlgorithms(
  distances: readonly number[],
  options: { earlyExit?: boolean } = {},
): ProfileResult {
  validate(distances)
  const earlyExit = options.earlyExit ?? false

  // 1. Profil Iteratif (Sequential Fold)
  let iterModuloOps = 0
  let iterGcd = distances[0] ?? 0
  if (!(earlyExit && iterGcd === 1)) {
    for (let i = 1; i < distances.length; i++) {
      let b = distances[i]
      while (b !== 0) {
        const remainder = iterGcd % b
        iterModuloOps++
        iterGcd = b
        b = remainder
      }
      if (earlyExit && iterGcd === 1) break
    }
  }
  const iterResult = simplify(distances, iterGcd)

  // 2. Profil Rekursif (Divide & Conquer)
  let recModuloOps = 0
  let recCalls = 0
  let maxDepth = distances.length === 0 ? 1 : 0

  function tracedGcdPair(a: number, b: number, depth: number): number {
    recCalls++
    if (depth > maxDepth) maxDepth = depth
    if (b === 0) return a
    recModuloOps++
    return tracedGcdPair(b, a % b, depth + 1)
  }

  function tracedDivide(left: number, right: number, depth: number): number {
    recCalls++
    if (depth > maxDepth) maxDepth = depth
    if (left > right) return 0
    if (left === right) return distances[left]
    const mid = left + Math.floor((right - left) / 2)
    const leftVal = tracedDivide(left, mid, depth + 1)
    if (earlyExit && leftVal === 1) return 1
    const rightVal = tracedDivide(mid + 1, right, depth + 1)
    return tracedGcdPair(leftVal, rightVal, depth + 1)
  }

  const recGcd = tracedDivide(0, distances.length - 1, 1)
  const recResult = simplify(distances, recGcd)

  const consistent =
    iterResult.gcd === recResult.gcd &&
    iterResult.ratios.length === recResult.ratios.length &&
    iterResult.ratios.every((v, idx) => v === recResult.ratios[idx])

  return {
    iterative: {
      gcd: iterResult.gcd,
      ratios: iterResult.ratios,
      moduloOps: iterModuloOps,
      recursiveCalls: 0,
      maxStackDepth: 1,
    },
    recursive: {
      gcd: recResult.gcd,
      ratios: recResult.ratios,
      moduloOps: recModuloOps,
      recursiveCalls: recCalls,
      maxStackDepth: maxDepth,
    },
    consistent,
  }
}

/** PRNG deterministik Mulberry32 untuk reproduktibilitas skenario Average Case. */
export function createSeededRng(seed: number = DEFAULT_SEED): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** N ruas berasal dari N + 1 titik simulasi di sekitar pusat Purwokerto. */
function simulateRoad(n: number, rng: () => number): number[] {
  let lat = -7.424
  let lng = 109.23
  const points: Coordinate[] = [{ lat, lng }]
  for (let i = 0; i < n; i++) {
    const step = 0.0002 + rng() * 0.0008
    const direction = rng() < 0.5 ? -1 : 1
    if (rng() < 0.5) {
      lat += lat < -7.45 ? step : lat > -7.40 ? -step : direction * step
    } else {
      lng += lng < 109.20 ? step : lng > 109.26 ? -step : direction * step
    }
    points.push({ lat, lng })
  }
  return consecutiveDistances(points)
}

export function generateDataset(n: number, scenario: Scenario, seed: number = DEFAULT_SEED): number[] {
  if (!Number.isSafeInteger(n) || n < 1 || n > 0xffff_ffff) {
    throw new RangeError('N harus berupa ukuran array positif yang valid.')
  }
  switch (scenario) {
    case 'best':
      // Semua ruas kelipatan/nilai sama -> Ω(N), tepat 1 operasi modulo per langkah iteratif.
      return Array<number>(n).fill(100)
    case 'average':
      return simulateRoad(n, createSeededRng(seed))
    case 'worst':
      // Pasangan Fibonacci berurutan F16 (987) dan F15 (610) menurut Teorema Lamé.
      // Catatan analitis:
      // Pada sequential iterative fold, FPB cepat jatuh ke 1 setelah pasangan pertama
      // sehingga langkah berikutnya hanya memproses gcd(1, x) -> O(N + log M).
      // Pada Divide & Conquer rekursif, setiap pasangan daun tetap mengeksekusi
      // rantai Fibonacci penuh sebelum bergabung -> O(N log M).
      return Array.from({ length: n }, (_, i) => (i % 2 === 0 ? 987 : 610))
    default:
      throw new RangeError('Skenario tidak dikenal.')
  }
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

function mean(values: number[]): number {
  let sum = 0
  for (let i = 0; i < values.length; i++) sum += values[i]
  return sum / values.length
}

/**
 * Mengukur waktu eksekusi dengan JIT warmup + adaptive batching agar
 * presisi tetap terjaga untuk N sangat kecil (N = 1..100) meskipun timer
 * browser dibatasi resolusinya.
 */
export function benchmarkDistances(
  distances: readonly number[],
  mode: Mode,
  options: BenchmarkOptions = {},
): BenchmarkResult {
  validate(distances)
  const runs = Math.max(3, options.runs ?? 15)
  const pureGcd = options.pureGcd ?? true
  const earlyExit = options.earlyExit ?? false

  const runIterative = (): number =>
    pureGcd ? gcdOnlyIterative(distances, earlyExit) : simplify(distances, gcdOnlyIterative(distances, earlyExit)).gcd
  const runRecursive = (): number =>
    pureGcd ? gcdOnlyRecursive(distances, earlyExit) : simplify(distances, gcdOnlyRecursive(distances, earlyExit)).gcd

  let sink = 0

  // 1. JIT Warmup
  const warmupCount = distances.length <= 200 ? 64 : 6
  for (let w = 0; w < warmupCount; w++) {
    if (mode !== 'recursive') sink ^= runIterative()
    if (mode !== 'iterative') sink ^= runRecursive()
  }

  // 2. Adaptive batching: target durasi minimal ~2ms per batch untuk mengatasi resolusi performance.now()
  const probeFn = mode === 'recursive' ? runRecursive : runIterative
  const targetBatchMs = 2.0
  const maxBatch = distances.length <= 50 ? 8192 : distances.length <= 500 ? 1024 : 128
  let batchSize = 1
  while (batchSize < maxBatch) {
    const t0 = performance.now()
    for (let k = 0; k < batchSize; k++) {
      sink ^= probeFn()
    }
    const elapsed = performance.now() - t0
    if (elapsed >= targetBatchMs) break
    batchSize *= 2
  }

  function measureBatch(fn: () => number): number {
    const start = performance.now()
    for (let k = 0; k < batchSize; k++) {
      sink ^= fn()
    }
    return (performance.now() - start) / batchSize
  }

  const iterSamples: number[] = []
  const recSamples: number[] = []

  // 3. Pengukuran berselang-seling untuk meniadakan bias urutan cache/JIT
  for (let i = 0; i < runs; i++) {
    if (mode === 'iterative') {
      iterSamples.push(measureBatch(runIterative))
    } else if (mode === 'recursive') {
      recSamples.push(measureBatch(runRecursive))
    } else if (i % 2 === 0) {
      iterSamples.push(measureBatch(runIterative))
      recSamples.push(measureBatch(runRecursive))
    } else {
      recSamples.push(measureBatch(runRecursive))
      iterSamples.push(measureBatch(runIterative))
    }
  }

  // Hindari dead-code elimination secara aman tanpa side effect
  if (sink === Number.MIN_SAFE_INTEGER) {
    console.debug(sink)
  }

  return {
    runs,
    batchSize,
    pureGcd,
    earlyExit,
    iterativeMs: mode === 'recursive' ? null : mean(iterSamples),
    recursiveMs: mode === 'iterative' ? null : mean(recSamples),
    iterativeMedianMs: mode === 'recursive' ? null : median(iterSamples),
    recursiveMedianMs: mode === 'iterative' ? null : median(recSamples),
  }
}

/** Rata-rata waktu pencarian FPB dalam milidetik untuk satu N dan skenario. */
export function runBenchmark(n: number, scenario: Scenario, options: BenchmarkOptions = {}) {
  const distances = generateDataset(n, scenario)
  const result = benchmarkDistances(distances, 'both', options)
  return {
    n,
    scenario,
    runs: result.runs,
    batchSize: result.batchSize,
    iterativeMs: result.iterativeMs!,
    recursiveMs: result.recursiveMs!,
    iterativeMedianMs: result.iterativeMedianMs!,
    recursiveMedianMs: result.recursiveMedianMs!,
  }
}
