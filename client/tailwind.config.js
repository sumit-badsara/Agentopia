/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0F172A',
        surface: '#1E293B',
        'surface-elevated': '#334155',
        'border-subtle': 'rgba(255,255,255,0.08)',
        muted: '#272F42',
        'text-primary': '#F8FAFC',
        'text-muted': '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      animation: {
        'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-dot': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 8px rgba(34, 197, 94, 0.4)' },
          '50%': { opacity: '0.6', boxShadow: '0 0 16px rgba(34, 197, 94, 0.6)' },
        },
      },
    },
  },
  plugins: [],
};
