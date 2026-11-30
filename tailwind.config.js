/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // WaterTrack brand ramp — water blue
        brand: {
          50: '#E6F5FC',
          100: '#C2E7F8',
          200: '#8FD3F2',
          300: '#57BDEA',
          400: '#23A4DE',
          500: '#0288D1',
          600: '#0271AE',
          700: '#025A8A',
          800: '#034667',
          900: '#032F45',
        },
        safe: { DEFAULT: '#0FA36B', soft: '#E4F7EF', ink: '#065F3F' },
        caution: { DEFAULT: '#E39A02', soft: '#FEF4DF', ink: '#7A4E00' },
        danger: { DEFAULT: '#D8382B', soft: '#FDECEA', ink: '#8A1C12' },
        nodata: { DEFAULT: '#8A9BA6', soft: '#EEF2F5', ink: '#3E4C55' },

        // Semantic surfaces driven by CSS variables (light/dark)
        canvas: 'var(--wt-canvas)',
        surface: 'var(--wt-surface)',
        raised: 'var(--wt-raised)',
        line: 'var(--wt-line)',
        ink: 'var(--wt-ink)',
        muted: 'var(--wt-muted)',
        faint: 'var(--wt-faint)',
        overlay: 'var(--wt-overlay)',
      },
      fontFamily: {
        sans: [
          'Inter var',
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      fontSize: {
        // Slightly larger base type for older users / low-DPI Android screens
        xs: ['0.75rem', { lineHeight: '1.1rem' }],
        sm: ['0.8125rem', { lineHeight: '1.2rem' }],
        base: ['0.9375rem', { lineHeight: '1.45rem' }],
        lg: ['1.0625rem', { lineHeight: '1.55rem' }],
        xl: ['1.1875rem', { lineHeight: '1.6rem' }],
        '2xl': ['1.375rem', { lineHeight: '1.75rem' }],
        '3xl': ['1.75rem', { lineHeight: '2.1rem' }],
      },
      borderRadius: {
        xl: '0.9rem',
        '2xl': '1.15rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(3,47,69,0.06), 0 6px 18px -8px rgba(3,47,69,0.18)',
        float: '0 8px 30px -10px rgba(3,47,69,0.35)',
        inset: 'inset 0 0 0 1px var(--wt-line)',
      },
      minHeight: { tap: '48px' },
      minWidth: { tap: '48px' },
      maxWidth: { app: '480px', content: '1180px' },
      spacing: { safe: 'env(safe-area-inset-bottom)' },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(2,136,209,0.45)' },
          '70%': { boxShadow: '0 0 0 14px rgba(2,136,209,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(2,136,209,0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 220ms ease-out both',
        'pulse-ring': 'pulse-ring 2s infinite',
        shimmer: 'shimmer 1.4s infinite',
      },
    },
  },
  plugins: [],
};
