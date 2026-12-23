import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Judul singkat untuk bagian yang gagal dimuat. */
  label?: string
}

interface ErrorBoundaryState {
  failed: boolean
}

/** Mencegah error render satu bagian (mis. peta) mematikan seluruh dashboard. */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="panel p-5 text-center text-sm text-ink-600">
        <p className="font-semibold text-ink-800">{this.props.label ?? 'Bagian ini'} gagal dimuat.</p>
        <button
          type="button"
          className="action mt-3 border border-ink-200 bg-white text-xs text-ink-700 hover:bg-ink-50"
          onClick={() => this.setState({ failed: false })}
        >
          Coba lagi
        </button>
      </div>
    )
  }
}
