import { useEffect, useMemo, useState } from 'react'
import { MapContainer } from 'react-leaflet'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { gcdIterative, haversine, type Coordinate } from '../utils/sigmaAlgorithm'

const sample = [
  { lat: -7.4256, lng: 109.229 },
  { lat: -7.4253, lng: 109.235 },
  { lat: -7.4247, lng: 109.244 },
]
const routeUrl = 'https://router.project-osrm.org/route/v1/driving/' +
  sample.map(p => p.lng + ',' + p.lat).join(';') + '?overview=full&geometries=geojson'

// Interpolasi sepanjang geometri jalan agar belokan ikut dihitung.
function measureRoute(points: Coordinate[]) {
  const cumulative = [0]
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + haversine(points[i - 1], points[i]))
  }
  const total = cumulative[cumulative.length - 1]
  const at = (meters: number) => {
    const i = cumulative.findIndex(d => d >= meters)
    if (i <= 0) return points[i === 0 ? 0 : points.length - 1]
    const a = points[i - 1], b = points[i]
    const fraction = (meters - cumulative[i - 1]) / (cumulative[i] - cumulative[i - 1])
    return { lat: a.lat + (b.lat - a.lat) * fraction, lng: a.lng + (b.lng - a.lng) * fraction }
  }
  // Tempatkan sampel pada kelipatan meter bulat untuk demonstrasi FPB.
  const unit = Math.floor(total / 10)
  const offsets = [0, 2, 5, 7, 10].map(k => k * unit)
  const distances = offsets.slice(1).map((d, i) => d - offsets[i])
  const path = points.filter((_, i) => cumulative[i] < unit * 10)
  path.push(at(unit * 10))
  return {
    path, markers: offsets.map(at), distances,
    labels: distances.map((d, i) => at(offsets[i] + d / 2)),
    ...gcdIterative(distances),
  }
}

export default function RoadScaleMap() {
  const [map, setMap] = useState<L.Map | null>(null)
  const [points, setPoints] = useState(sample)
  const [status, setStatus] = useState('Memuat rute jalan…')
  const [tileError, setTileError] = useState(false)
  const route = useMemo(() => measureRoute(points), [points])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 10000)
    let active = true
    fetch(routeUrl, { signal: controller.signal })
      .then(response => response.json())
      .then(data => {
        const coords: [number, number][] = data.routes?.[0]?.geometry?.coordinates
        if (!Array.isArray(coords) || coords.length < 2) throw new Error('Rute kosong')
        if (active) {
          setPoints(coords.map(([lng, lat]) => ({ lat, lng })))
          setStatus('Rute OpenStreetMap melalui OSRM')
        }
      })
      .catch(() => { if (active) setStatus('Rute tidak tersedia · Garis simulasi') })
      .finally(() => clearTimeout(timer))
    return () => { active = false; clearTimeout(timer); controller.abort() }
  }, [])

  useEffect(() => {
    if (!map) return
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).on('tileerror', () => setTileError(true)).addTo(map)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => { observer.disconnect(); tiles.remove() }
  }, [map])

  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    L.polyline(route.path, { color: 'white', weight: 9 }).addTo(group)
    const line = L.polyline(route.path, { color: '#0f766e', weight: 5 }).addTo(group)
    map.fitBounds(line.getBounds(), { padding: [35, 65], maxZoom: 18, animate: false })
    route.markers.forEach((point, i) => {
      const name = String.fromCharCode(65 + i)
      const icon = L.divIcon({
        className: '', iconSize: [28, 28],
        html: '<div class="grid size-7 place-items-center rounded-full border-2 border-white bg-slate-900 font-bold text-white shadow">' + name + '</div>',
      })
      L.marker(point, { icon, title: 'Titik ' + name }).addTo(group)
        .bindPopup('Titik ' + name + ' · ' + point.lat.toFixed(5) + ', ' + point.lng.toFixed(5))
    })
    route.labels.forEach((point, i) => {
      L.tooltip({ permanent: true, direction: i % 2 ? 'bottom' : 'top', offset: [0, i % 2 ? 15 : -15], opacity: 1 })
        .setLatLng(point).setContent('<b>' + route.distances[i] + ' m</b>').addTo(group)
    })
    return () => { group.remove() }
  }, [map, route])

  return <section className="panel overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-3 p-5">
      <div>
        <h2 className="font-bold">Peta ruas jalan Purwokerto</h2>
        <p className="mt-1 text-xs text-slate-500" role="status">{status}{tileError && ' · Sebagian peta dasar gagal dimuat'}</p>
      </div>
      <button className="action border border-slate-300 hover:bg-slate-50" disabled={!map}
        onClick={() => map?.fitBounds(L.latLngBounds(route.path), { padding: [35, 65], maxZoom: 18 })}>
        Tampilkan seluruh rute
      </button>
    </div>
    <MapContainer ref={setMap} scrollWheelZoom={false} className="relative z-0 h-80 w-full sm:h-96" />
    <div className="p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="caption">Jarak A–B, B–C, C–D, D–E (m)</div>
          <strong className="text-lg">{route.distances.join(' : ')}</strong>
        </div>
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="caption">FPB</div><strong className="text-lg">{route.gcd} m</strong>
        </div>
        <div className="rounded-xl bg-teal-50 p-4 text-teal-800">
          <div className="caption">Rasio ruas setelah dibagi FPB</div>
          <strong className="text-lg">{route.ratios.join(' : ')}</strong>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">Contoh terpisah dari benchmark. Titik A–E ditempatkan pada 0%, 20%, 50%, 70%, dan 100% panjang contoh yang dibulatkan turun ke kelipatan 10 m. Satu unit rasio mewakili {route.gcd} m.</p>
    </div>
  </section>
}
