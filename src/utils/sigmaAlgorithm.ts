export interface Coordinate {
  lat: number
  lng: number
}

export type Scenario = 'best' | 'average' | 'worst'
export interface ScaleResult {
  gcd: number
  ratios: number[]
}

const radians = Math.PI / 180

/** Jarak lingkaran besar dalam meter antara dua simpul jalan. */
export function haversine(a: Coordinate, b: Coordinate): number {
  const h = Math.sin((b.lat - a.lat) * radians / 2) ** 2
    + Math.cos(a.lat * radians) * Math.cos(b.lat * radians)
    * Math.sin((b.lng - a.lng) * radians / 2) ** 2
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
  for (const d of distances) {
    if (!Number.isSafeInteger(d) || d < 0) {
      throw new RangeError('Jarak harus berupa bilangan bulat aman dan nonnegatif.')
    }
  }
}

function simplify(distances: readonly number[], gcd: number): ScaleResult {
  // Untuk array kosong atau semua jarak nol, pertahankan bentuk input.
  return { gcd, ratios: distances.map(d => gcd === 0 ? 0 : d / gcd) }
}

function iterative(distances: readonly number[]): ScaleResult {
  let a = distances[0] ?? 0
  for (let i = 1; i < distances.length; i++) {
    let b = distances[i]
    while (b !== 0) {
      const remainder = a % b
      a = b
      b = remainder
    }
  }
  return simplify(distances, a)
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

// Kedalaman O(log N + log M), dengan M dibatasi oleh Number.MAX_SAFE_INTEGER.
function divide(distances: readonly number[], left: number, right: number): number {
  if (left > right) return 0
  if (left === right) return distances[left]
  const mid = left + Math.floor((right - left) / 2)
  return gcd(divide(distances, left, mid), divide(distances, mid + 1, right))
}

function recursive(distances: readonly number[]): ScaleResult {
  return simplify(distances, divide(distances, 0, distances.length - 1))
}

export function gcdIterative(distances: readonly number[]): ScaleResult {
  validate(distances)
  return iterative(distances)
}

export function gcdRecursive(distances: readonly number[]): ScaleResult {
  validate(distances)
  return recursive(distances)
}

/** N ruas berasal dari N + 1 titik simulasi di sekitar pusat Purwokerto. */
function simulateRoad(n: number): number[] {
  let lat = -7.424
  let lng = 109.23
  const points = [{ lat, lng }]
  for (let i = 0; i < n; i++) {
    const step = 0.0002 + Math.random() * 0.0008
    const direction = Math.random() < 0.5 ? -1 : 1
    if (Math.random() < 0.5) {
      lat += lat < -7.45 ? step : lat > -7.40 ? -step : direction * step
    } else {
      lng += lng < 109.20 ? step : lng > 109.26 ? -step : direction * step
    }
    points.push({ lat, lng })
  }
  return consecutiveDistances(points)
}

export function generateDataset(n: number, scenario: Scenario): number[] {
  if (!Number.isSafeInteger(n) || n < 1 || n > 0xffff_ffff) {
    throw new RangeError('N harus berupa ukuran array positif yang valid.')
  }
  switch (scenario) {
    case 'best':
      return Array<number>(n).fill(100)
    case 'average':
      return simulateRoad(n)
    case 'worst':
      // F16 dan F15 memerlukan banyak langkah Euclid per pasangan.
      // Setelah FPB kumulatif menjadi 1, efek ini berkurang pada versi iteratif.
      return Array.from({ length: n }, (_, i) => i % 2 === 0 ? 987 : 610)
    default:
      throw new RangeError('Skenario tidak dikenal.')
  }
}

/** Rata-rata waktu pencarian FPB dan pembentukan rasio dalam milidetik. */
export function runBenchmark(n: number, scenario: Scenario) {
  const distances = generateDataset(n, scenario)
  const { iterativeMs, recursiveMs, runs } = benchmarkDistances(distances, 'both')
  return { n, scenario, runs, iterativeMs: iterativeMs!, recursiveMs: recursiveMs! }
}

export type Mode = 'iterative' | 'recursive' | 'both'

export function benchmarkDistances(distances: readonly number[], mode: Mode) {
  validate(distances)
  const runs = 15
  let iterativeMs = 0
  let recursiveMs = 0

  function measure(algorithm: typeof iterative): number {
    const start = performance.now()
    algorithm(distances)
    return performance.now() - start
  }

  // Gunakan data identik dan selang-seling urutan pengukuran.
  for (let i = 0; i < runs; i++) {
    if (mode === 'iterative') iterativeMs += measure(iterative)
    else if (mode === 'recursive') recursiveMs += measure(recursive)
    else if (i % 2 === 0) {
      iterativeMs += measure(iterative)
      recursiveMs += measure(recursive)
    } else {
      recursiveMs += measure(recursive)
      iterativeMs += measure(iterative)
    }
  }
  return {
    runs,
    iterativeMs: mode === 'recursive' ? null : iterativeMs / runs,
    recursiveMs: mode === 'iterative' ? null : recursiveMs / runs,
  }
}
