import { useEffect, useMemo, useState } from 'react'
import { MapContainer } from './LeafletFallback'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPinIcon } from './Icons'
import { gcdIterative, haversine, type Coordinate } from '../utils/sigmaAlgorithm'

const SAMPLE_COORDS: Coordinate[] = [
  { lat: -7.4256, lng: 109.229 },
  { lat: -7.4253, lng: 109.235 },
  { lat: -7.4247, lng: 109.244 },
]

const ROUTE_URL =
  'https://router.project-osrm.org/route/v1/driving/' +
  SAMPLE_COORDS.map((p) => `${p.lng},${p.lat}`).join(';') +
  '?overview=full&geometries=geojson'

// Interpolasi sepanjang geometri jalan agar belokan ikut dihitung.
function measureRoute(points: Coordinate[]) {
  const cumulative = [0]
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + haversine(points[i - 1], points[i]))
  }
  const total = cumulative[cumulative.length - 1]
  const at = (meters: number) => {
    const i = cumulative.findIndex((d) => d >= meters)
    if (i <= 0) return points[i === 0 ? 0 : points.length - 1]
    const a = points[i - 1]
    const b = points[i]
    const fraction = (meters - cumulative[i - 1]) / (cumulative[i] - cumulative[i - 1])
    return { lat: a.lat + (b.lat - a.lat) * fraction, lng: a.lng + (b.lng - a.lng) * fraction }
  }
  // Tempatkan sampel pada kelipatan meter bulat untuk demonstrasi FPB.
  const unit = Math.floor(total / 10)
  const offsets = [0, 2, 5, 7, 10].map((k) => k * unit)
  const distances = offsets.slice(1).map((d, i) => d - offsets[i])
  const path = points.filter((_, i) => cumulative[i] < unit * 10)
  path.push(at(unit * 10))
  return {
    path,
    markers: offsets.map(at),
    distances,
    labels: distances.map((d, i) => at(offsets[i] + d / 2)),
    ...gcdIterative(distances),
  }
}

function getFitOptions(targetMap: L.Map): L.FitBoundsOptions {
  const isNarrow = targetMap.getSize().x < 520
  return {
    padding: isNarrow ? [24, 34] : [35, 65],
    maxZoom: isNarrow ? 17 : 18,
  }
}

export default function RoadScaleMap() {
  const [map, setMap] = useState<L.Map | null>(null)
  const [points, setPoints] = useState<Coordinate[]>(SAMPLE_COORDS)
  const [routeMode, setRouteMode] = useState<'loading' | 'osrm' | 'fallback'>('loading')
  const [tileError, setTileError] = useState(false)
  const route = useMemo(() => measureRoute(points), [points])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 10000)
    let active = true
    fetch(ROUTE_URL, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        const coords: [number, number][] = data.routes?.[0]?.geometry?.coordinates
        if (!Array.isArray(coords) || coords.length < 2) throw new Error('Rute kosong')
        if (active) {
          setPoints(coords.map(([lng, lat]) => ({ lat, lng })))
          setRouteMode('osrm')
        }
      })
      .catch(() => {
        if (active) setRouteMode('fallback')
      })
      .finally(() => clearTimeout(timer))
    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (!map) return
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
      .on('tileerror', () => setTileError(true))
      .addTo(map)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => {
      observer.disconnect()
      tiles.remove()
    }
  }, [map])

  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    L.polyline(route.path, { color: 'white', weight: 9 }).addTo(group)
    const line = L.polyline(route.path, { color: '#533afd', weight: 5 }).addTo(group)
    map.fitBounds(line.getBounds(), { ...getFitOptions(map), animate: false })

    route.markers.forEach((point, i) => {
      const name = String.fromCharCode(65 + i)
      const icon = L.divIcon({
        className: '',
        iconSize: [28, 28],
        html: `<div class="grid size-7 place-items-center rounded-full border-2 border-white bg-ink-900 text-xs font-semibold text-white">${name}</div>`,
      })
      L.marker(point, { icon, title: `Titik ${name}` })
        .addTo(group)
        .bindPopup(`Titik ${name} · ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`)
    })

    route.labels.forEach((point, i) => {
      L.tooltip({
        permanent: true,
        className: 'sigma-map-tooltip',
        direction: i % 2 ? 'bottom' : 'top',
        offset: [0, i % 2 ? 12 : -12],
        opacity: 1,
      })
        .setLatLng(point)
        .setContent(`<b>${route.distances[i]} m</b>`)
        .addTo(group)
    })

    return () => {
      group.remove()
    }
  }, [map, route])

  const statusBadge =
    routeMode === 'osrm'
      ? {
          text: 'OSRM Live Route',
          cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        }
      : routeMode === 'fallback'
        ? {
            text: 'Simulasi Offline',
            cls: 'border-amber-200 bg-amber-50 text-amber-800',
          }
        : {
            text: 'Memuat OSRM…',
            cls: 'border-ink-200 bg-ink-100 text-ink-600',
          }

  return (
    <section id="peta-studi-kasus" className="panel scroll-mt-28 overflow-hidden md:scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 p-4 sm:p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-base text-ink-900 sm:text-lg">
              <MapPinIcon className="size-4 text-iter-600" />
              <span>Peta Studi Kasus Ruas Jalan Purwokerto</span>
            </h2>
            <span
              role="status"
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.cls}`}
            >
              {statusBadge.text}
              {tileError ? ' · Basemap terbatas' : ''}
            </span>
          </div>
          <p className="mt-1 break-words text-xs text-ink-500">
            Ilustrasi penskalaan rasio jarak nyata A–E dengan Euclidean GCD (terpisah dari data benchmark).
          </p>
        </div>

        <button
          type="button"
          className="action shrink-0 border border-ink-200 bg-white px-3.5 py-2 text-xs text-ink-700 hover:bg-ink-50"
          disabled={!map}
          onClick={() => map && map.fitBounds(L.latLngBounds(route.path), getFitOptions(map))}
        >
          Reset View
        </button>
      </div>

      <MapContainer ref={setMap} scrollWheelZoom={false} className="relative z-0 h-64 w-full sm:h-80 lg:h-96" />

      <div className="p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="panel-subtle min-w-0 p-3.5 sm:p-4">
            <div className="caption">Jarak A–B, B–C, C–D, D–E (m)</div>
            <strong className="font-mono-tabular mt-1 block break-words text-sm font-semibold text-ink-900 sm:text-base lg:text-lg">
              {route.distances.join(' : ')}
            </strong>
          </div>

          <div className="panel-subtle min-w-0 p-3.5 sm:min-w-[120px] sm:p-4 sm:text-center">
            <div className="caption">FPB</div>
            <strong className="font-mono-tabular mt-1 block text-sm font-semibold text-ink-900 sm:text-base lg:text-lg">
              {route.gcd} m
            </strong>
          </div>

          <div className="min-w-0 rounded-md border border-iter-200/80 bg-iter-50/80 p-3.5 text-iter-900 sm:p-4">
            <div className="caption text-iter-700">Rasio Akhir (÷ FPB)</div>
            <strong className="font-mono-tabular mt-1 block break-words text-sm font-semibold sm:text-base lg:text-lg">
              {route.ratios.join(' : ')}
            </strong>
          </div>
        </div>

        <p className="mt-3 break-words text-xs leading-relaxed text-ink-500">
          Titik A–E ditempatkan pada 0%, 20%, 50%, 70%, dan 100% panjang rute contoh yang dibulatkan ke kelipatan 10 m.
          Setiap 1 satuan rasio peta mewakili jarak riil <strong className="font-mono-tabular text-ink-700">{route.gcd} m</strong>.
        </p>
      </div>
    </section>
  )
}
