/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Modular scale (~1.25) for a 16px body.
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.4rem' }],
        base: ['1rem', { lineHeight: '1.6rem' }],
        lg: ['1.25rem', { lineHeight: '1.75rem' }],
        xl: ['1.5625rem', { lineHeight: '2rem' }],
        '2xl': ['1.953rem', { lineHeight: '2.25rem' }],
        '3xl': ['2.441rem', { lineHeight: '2.6rem' }],
        '4xl': ['3.052rem', { lineHeight: '3.1rem' }],
        '5xl': ['3.815rem', { lineHeight: '3.7rem' }],
      },
      colors: {
        paper: { DEFAULT: '#F5F7FA', raised: '#FFFFFF', rule: '#D9DFE8', sunk: '#EBEFF5', edge: '#8A94AB' },
        ink: { DEFAULT: '#16213A', soft: '#47526B', faint: '#5A6480' },
        stamp: { DEFAULT: '#3743C4', soft: '#E8EAFB' },
        // Bands from the handbook's own Table 1.
        g1: { band: '#F9D3B5', soft: '#FDEEE2', DEFAULT: '#8F4313' },
        g2: { band: '#F4D9DC', soft: '#FBEFF0', DEFAULT: '#8C2B44' },
        g3: { band: '#C9DAF3', soft: '#EBF1FB', DEFAULT: '#28509A' },
        warn: { DEFAULT: '#7A4B00', soft: '#FFF4DB', line: '#F1D9A6' },
        ok: { DEFAULT: '#1D6440', soft: '#E4F4EA', line: '#B9DFC7' },
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '8px',
        lg: '12px',
      },
    },
  },
  plugins: [],
};
