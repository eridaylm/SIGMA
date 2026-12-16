import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const alias: Record<string, string> = {}
try {
  require.resolve('react-leaflet')
} catch {
  alias['react-leaflet'] = fileURLToPath(new URL('./src/components/LeafletFallback.tsx', import.meta.url))
}

export default { esbuild: { jsx: "automatic" as const }, resolve: { alias } }
