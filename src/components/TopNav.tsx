interface TopNavProps {
  busy: boolean
  progressText: string | null
}

const NAV_LINKS = [
  { href: '#benchmark', label: 'Benchmark' },
  { href: '#peta-studi-kasus', label: 'Peta Studi Kasus' },
  { href: '#analisis-kompleksitas', label: 'Analisis Kompleksitas' },
]

export default function TopNav({ busy, progressText }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <a href="#benchmark" className="flex min-w-0 items-center gap-2.5 focus:outline-none sm:gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink-900 text-xl font-bold text-iter-400 shadow-sm transition-transform hover:scale-105 sm:size-10">
            Σ
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold tracking-[0.18em] text-[#0d253d]">
              SIGMA
            </span>
            <span className="mt-0.5 block truncate text-[10px] font-medium tracking-wide text-ink-500">
              Euclidean GCD Lab
            </span>
          </div>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ink-600 transition-colors hover:bg-ink-100 hover:text-ink-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {busy && progressText ? (
            <span className="inline-flex max-w-[165px] items-center gap-1.5 rounded-full border border-iter-200 bg-iter-50 px-2.5 py-1 text-[11px] font-semibold text-iter-800 sm:max-w-none sm:gap-2 sm:px-3 sm:text-xs">
              <span className="size-2 shrink-0 animate-pulse rounded-full bg-iter-600" />
              <span className="font-mono-tabular truncate">{progressText}</span>
            </span>
          ) : (
            <span className="hidden rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-[11px] font-semibold text-ink-600 sm:inline-flex">
              SIGMA-IF-13-03 · 2026/2027
            </span>
          )}
        </div>
      </div>
      <nav
        aria-label="Navigasi utama (ringkas)"
        className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 border-t border-ink-100/80 px-3.5 py-2 md:hidden"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="rounded-full border border-ink-200/70 bg-ink-50/70 px-2.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-ink-100 hover:text-ink-900"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
