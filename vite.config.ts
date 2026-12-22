import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)
const alias: Record<string, string> = {}
try {
  require.resolve('react-leaflet')
} catch {
  alias['react-leaflet'] = fileURLToPath(new URL('./src/components/LeafletFallback.tsx', import.meta.url))
}

export default defineConfig({
  base: '/',
  esbuild: { jsx: 'automatic' },
  resolve: { alias },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) {
            return 'recharts-vendor'
          }
          if (id.includes('leaflet')) {
            return 'leaflet-vendor'
          }
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
            return 'react-vendor'
          }
        },
      },
    },
  },
})
