// Container peta Leaflet ringan (tanpa react-leaflet) dengan tampilan cadangan bila peta gagal dibuat.
import { forwardRef, useEffect, useRef, useState } from 'react'
import { map, type Map } from 'leaflet'
import { MapPinIcon } from './Icons'

interface FallbackMapProps {
  className?: string
  scrollWheelZoom?: boolean
}

export const MapContainer = forwardRef<Map, FallbackMapProps>(function MapContainer(
  { className = 'relative z-0 h-64 w-full sm:h-80 lg:h-96', scrollWheelZoom = false },
  ref,
) {
  const element = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!element.current) return
    let instance: Map | null = null
    try {
      instance = map(element.current, { scrollWheelZoom })
      setFailed(false)
      if (typeof ref === 'function') ref(instance)
      else if (ref) ref.current = instance
    } catch {
      setFailed(true)
      if (typeof ref === 'function') ref(null)
      else if (ref) ref.current = null
    }
    return () => {
      if (typeof ref === 'function') ref(null)
      else if (ref) ref.current = null
      instance?.remove()
    }
  }, [ref, scrollWheelZoom])

  if (failed) {
    return (
      <div
        role="status"
        className={`flex flex-col items-center justify-center bg-ink-50 p-6 text-center text-ink-600 ${className}`}
      >
        <div className="mb-2.5 grid size-10 place-items-center rounded-lg bg-iter-50 text-iter-600 ring-1 ring-iter-200/70">
          <MapPinIcon className="size-5" />
        </div>
        <p className="text-sm font-semibold text-ink-800">Peta interaktif tidak dapat dimuat</p>
        <p className="mt-1 max-w-sm break-words text-xs leading-relaxed text-ink-500">
          Ringkasan jarak ruas A–E dan hasil penyederhanaan FPB tetap tersedia di bawah.
        </p>
      </div>
    )
  }

  return <div className={className} ref={element} />
})
