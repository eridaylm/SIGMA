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
    <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <a href="#benchmark" className="flex items-center gap-3 focus:outline-none">
          <span className="grid size-9 place-items-center rounded-md bg-ink-900 text-lg font-semibold text-iter-400">
            Σ
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-[0.18em] text-[#0d253d]">
              SIGMA
            </span>
            <span className="block text-[11px] font-medium text-ink-500">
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

        <div className="flex items-center gap-2">
          {busy && progressText ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-iter-200 bg-iter-50 px-3 py-1 text-xs font-semibold text-iter-800">
              <span className="size-2 animate-pulse rounded-full bg-iter-600" />
              <span className="font-mono-tabular">{progressText}</span>
            </span>
          ) : (
            <span className="hidden rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-[11px] font-semibold text-ink-600 sm:inline-flex">
              AKA 2026/2027 · Purwokerto
            </span>
          )}
        </div>
      </div>
      <nav
        aria-label="Navigasi utama (ringkas)"
        className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 md:hidden"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="shrink-0 rounded-full px-3 py-2 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
