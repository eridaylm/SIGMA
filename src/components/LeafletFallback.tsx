// Container lokal saat paket react-leaflet belum tersedia di instalasi offline.
import { forwardRef, useEffect, useRef } from 'react'
import { map, type Map } from 'leaflet'

export const MapContainer = forwardRef<Map, { className: string, scrollWheelZoom: boolean }>(
function MapContainer({ className, scrollWheelZoom }, ref) {
  const element = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const instance = map(element.current!, { scrollWheelZoom })
    if (typeof ref === 'function') ref(instance)
    else if (ref) ref.current = instance
    return () => {
      if (typeof ref === 'function') ref(null)
      else if (ref) ref.current = null
      instance.remove()
    }
  }, [ref, scrollWheelZoom])
  return <div className={className} ref={element} />
})
