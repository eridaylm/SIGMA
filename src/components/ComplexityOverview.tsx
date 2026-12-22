const COMPLEXITY_ROWS = [
  {
    aspect: 'Best Case Time',
    iterative: 'Ω(N)',
    recursive: 'Ω(N)',
    note: 'Semua jarak bernilai sama/kelipatan (mis. 100 m); setiap pasangan selesai dalam 1 operasi modulo.',
  },
  {
    aspect: 'Average Case Time',
    iterative: 'Θ(N + log M)',
    recursive: 'Θ(N log M) / Θ(N)',
    note: 'Pada data acak Purwokerto, FPB cepat mengecil di iteratif, sedangkan D&C melakukan reduksi pohon biner N−1 simpul.',
  },
  {
    aspect: 'Worst Case Time (Lamé)',
    iterative: 'O(N + log M)',
    recursive: 'O(N log M)',
    note: 'Pada [987, 610, 987, 610, ...], iteratif langsung jatuh ke FPB = 1 setelah pasangan pertama; D&C tetap mengeksekusi rantai Fibonacci di setiap pasangan daun.',
  },
  {
    aspect: 'Space / Call Stack',
    iterative: 'O(1)',
    recursive: 'O(log N + log M)',
    note: 'Iteratif hanya memakai variabel skalar tetap; D&C menjaga kedalaman stack logaritmik meski N = 10.000.',
  },
]

const ITERATIVE_PSEUDOCODE = `function gcdIterative(D[0..N-1]):
  a ← D[0]
  for i ← 1 to N - 1 do
    b ← D[i]
    while b ≠ 0 do
      rem ← a mod b
      a ← b
      b ← rem
    // opsional: if a = 1 then break
  return simplify(D, a)`

const RECURSIVE_PSEUDOCODE = `function gcdPair(a, b):
  if b = 0 then return a
  return gcdPair(b, a mod b)

function divide(D, left, right):
  if left = right then return D[left]
  mid ← ⌊(left + right) / 2⌋
  gL ← divide(D, left, mid)
  gR ← divide(D, mid + 1, right)
  return gcdPair(gL, gR)`

export default function ComplexityOverview() {
  return (
    <section id="analisis-kompleksitas" className="scroll-mt-28 space-y-5 md:scroll-mt-20">
      <div className="panel overflow-hidden">
        <div className="border-b border-ink-100 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base text-ink-900 sm:text-lg">
                Analisis Kompleksitas Asimtotik &amp; Desain Algoritma
              </h2>
              <p className="mt-1 break-words text-xs text-ink-500">
                Ringkasan teoretis dengan <code className="font-mono">N</code> = jumlah ruas jalan dan{' '}
                <code className="font-mono">M</code> = nilai jarak maksimum (m).
              </p>
            </div>
            <span className="rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-[11px] font-semibold text-ink-600">
              Teorema Lamé · Divide &amp; Conquer
            </span>
          </div>
        </div>

        <p className="border-b border-ink-100 bg-ink-50/70 px-4 py-1.5 text-[11px] text-ink-500 sm:hidden">
          Geser tabel ke samping untuk membaca perbandingan lengkap →
        </p>

        <div className="w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-ink-200 bg-ink-50 text-[11px] text-ink-600">
              <tr>
                <th>Aspek Analisis</th>
                <th className="text-iter-700">Iteratif (Sequential Fold)</th>
                <th className="text-rec-700">Rekursif (Divide &amp; Conquer)</th>
                <th className="whitespace-normal">Penjelasan Analitis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {COMPLEXITY_ROWS.map((item) => (
                <tr key={item.aspect} className="align-top hover:bg-ink-50/70">
                  <td className="font-semibold text-ink-900">{item.aspect}</td>
                  <td className="font-mono-tabular font-semibold text-iter-700">{item.iterative}</td>
                  <td className="font-mono-tabular font-semibold text-rec-700">{item.recursive}</td>
                  <td className="min-w-[260px] whitespace-normal text-xs leading-relaxed text-ink-600">
                    {item.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Analytical Callouts */}
        <div className="grid gap-3 border-t border-ink-100 bg-ink-50/60 p-4 sm:grid-cols-2 sm:p-5">
          <div className="min-w-0 rounded-md border border-amber-200/80 bg-amber-50/60 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-amber-900">
              Fenomena Worst Case (Teorema Lamé)
            </h3>
            <p className="mt-1.5 break-words text-xs leading-relaxed text-amber-950/80">
              Dataset terburuk <code className="break-words font-mono font-semibold">[987, 610, 987, 610, …]</code>{' '}
              memaksa langkah Euclid maksimum (15 modulo) di setiap pasangan daun pada pohon{' '}
              <strong>Divide &amp; Conquer</strong>, sehingga operasi modulo tumbuh proporsional{' '}
              <code className="font-mono">O(N log M)</code>. Sebaliknya, pada{' '}
              <strong>Sequential Iterative Fold</strong>, setelah pasangan pertama menghasilkan{' '}
              <code className="break-words font-mono">gcd(987, 610) = 1</code>, seluruh sisa elemen hanya melakukan{' '}
              <code className="font-mono">gcd(1, x)</code> (2 langkah modulo/elemen), bahkan 0 langkah jika{' '}
              <em>Early Exit</em> aktif.
            </p>
          </div>

          <div className="min-w-0 rounded-md border border-rec-200/80 bg-rec-50/50 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-rec-900">
              Mengapa Divide &amp; Conquer, Bukan Rekursi Linear O(N)?
            </h3>
            <p className="mt-1.5 break-words text-xs leading-relaxed text-rec-950/80">
              Rekursi linear <code className="break-all font-mono sm:break-words">gcd(D[i], linearRec(i+1))</code> memerlukan{' '}
              <code className="font-mono">N</code> frame stack berturut-turut, yang berisiko memicu{' '}
              <em>Maximum call stack size exceeded</em> di JavaScript saat <code className="font-mono">N = 10.000</code>.
              Pendekatan <strong>Divide &amp; Conquer</strong> membagi array menjadi dua paruh sehingga kedalaman stack
              terjaga pada <code className="break-words font-mono">O(log N + log M)</code> (~14–29 frame saja untuk N = 10.000).
            </p>
          </div>
        </div>
      </div>

      {/* Side-by-side Pseudocode Cards */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="panel min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-iter-100 bg-iter-50/60 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-iter-600" />
              <h3 className="text-sm font-semibold text-iter-950">Pseudocode Iteratif</h3>
            </div>
            <span className="font-mono-tabular rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-iter-700 ring-1 ring-iter-200">
              Space O(1)
            </span>
          </div>
          <pre className="font-mono-tabular overflow-x-auto p-4 text-[11px] leading-relaxed text-ink-800 sm:p-5 sm:text-xs">
            <code>{ITERATIVE_PSEUDOCODE}</code>
          </pre>
        </div>

        <div className="panel min-w-0 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rec-100 bg-rec-50/60 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-rec-600" />
              <h3 className="text-sm font-semibold text-rec-950">Pseudocode Rekursif (D&amp;C)</h3>
            </div>
            <span className="font-mono-tabular rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-rec-700 ring-1 ring-rec-200">
              Stack O(log N + log M)
            </span>
          </div>
          <pre className="font-mono-tabular overflow-x-auto p-4 text-[11px] leading-relaxed text-ink-800 sm:p-5 sm:text-xs">
            <code>{RECURSIVE_PSEUDOCODE}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}
