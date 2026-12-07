/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          forest: '#123D2A',
          primary: '#1E6B45',
          leaf: '#78B85A',
          lime: '#B7DB78',
          cream: '#F7F5EB',
          dark: '#18271F',
          gold: '#C6A76A',
          darker: '#0B1F15',
          surface: '#FDFCF7',
        },
        farm: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        earth: {
          50: '#faf8f5',
          100: '#f3efe6',
          200: '#e5dcce',
          300: '#d3c2ad',
          400: '#bca188',
          500: '#aa866a',
          600: '#9b7359',
          700: '#815d48',
          800: '#6a4c3d',
          900: '#573f34',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(18, 61, 42, 0.12)',
        'glass-hover': '0 16px 40px 0 rgba(18, 61, 42, 0.20)',
        'glow-primary': '0 0 25px rgba(30, 107, 69, 0.35)',
        'glow-lime': '0 0 25px rgba(183, 219, 120, 0.50)',
        'glow-gold': '0 0 25px rgba(198, 167, 106, 0.40)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'scan-vertical': {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        }
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 2s infinite',
        'scan-vertical': 'scan-vertical 2.5s ease-in-out infinite alternate',
        'pulse-subtle': 'pulse-subtle 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
