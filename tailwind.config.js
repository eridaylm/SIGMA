/** Design tokens mirror DESIGN.md. iter = primary indigo (iteratif), rec = ruby (rekursif), ink = navy neutrals. */
export default {
  content: ['./index.html', './src/**/*.tsx'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f6f9fc', 100: '#eef2f7', 200: '#e3e8ee', 300: '#c9d3df', 400: '#64748d',
          500: '#64748d', 600: '#3d516a', 700: '#273951', 800: '#1a3049', 900: '#0d253d', 950: '#0a1d31',
        },
        iter: {
          50: '#f3f2ff', 100: '#e6e4ff', 200: '#d3d0ff', 300: '#b9b9f9', 400: '#665efd', 500: '#665efd',
          600: '#533afd', 700: '#4434d4', 800: '#2e2b8c', 900: '#1c1e54', 950: '#14153d',
        },
        rec: {
          50: '#fff0f4', 100: '#ffe0e8', 200: '#ffc2d1', 300: '#fb94ae', 400: '#f2557f', 500: '#ea2261',
          600: '#d11a55', 700: '#b01048', 800: '#8a0e3a', 900: '#5c0a27', 950: '#3d0619',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sohne-var', 'SF Pro Display', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        pop: '0 4px 12px -2px rgba(13, 37, 61, 0.14)',
      },
    },
  },
}
