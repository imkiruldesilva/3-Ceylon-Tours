/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#00133B',
          50: '#EEF2FA',
          100: '#D4DDF0',
          200: '#A9BCE0',
          300: '#7692C9',
          400: '#4264A8',
          500: '#1D3E82',
          600: '#0D2A66',
          700: '#061E52',
          800: '#00133B',
          900: '#000C26',
          950: '#00081A',
        },
        gold: {
          DEFAULT: '#C8A45E',
          light: '#E6D09E',
          dark: '#9E7D3E',
          muted: '#B5965A',
        },
        skyaccent: {
          DEFAULT: '#6BA3D6',
          light: '#A8CDE8',
          pale: '#EBF4FB',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      opacity: {
        48: '0.48',
        68: '0.68',
        72: '0.72',
        74: '0.74',
        78: '0.78',
        82: '0.82',
        84: '0.84',
        85: '0.85',
        86: '0.86',
        88: '0.88',
        92: '0.92',
        93: '0.93',
        94: '0.94',
        96: '0.96',
      },
      boxShadow: {
        luxury: '0 24px 60px -15px rgba(0, 19, 59, 0.28)',
        card: '0 12px 32px -12px rgba(0, 19, 59, 0.16)',
        gold: '0 10px 30px -10px rgba(200, 164, 94, 0.45)',
      },
      backgroundImage: {
        'navy-gradient': 'linear-gradient(135deg, #00133B 0%, #072257 55%, #000C26 100%)',
        'gold-gradient': 'linear-gradient(135deg, #DFC281 0%, #C8A45E 50%, #A9843D 100%)',
      },
      animation: {
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.82', transform: 'scale(1.04)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
