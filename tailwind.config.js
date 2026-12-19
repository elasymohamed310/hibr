/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#fdfaf4',
          100: '#f8f2e6',
          200: '#efe5d3',
          300: '#e2d3ba',
        },
        ink: {
          400: '#5d7691',
          500: '#3d5a7a',
          600: '#2c4666',
          700: '#1f3550',
          800: '#16283c',
          900: '#0f1c2b',
        },
        seal: '#9c5a3c',
      },
      fontFamily: {
        sans: ['Cairo', 'Noto Sans Arabic', 'system-ui', 'sans-serif'],
        serif: ['Iowan Old Style', 'Palatino Linotype', 'Georgia', 'serif'],
      },
      maxWidth: {
        page: '46rem',
      },
    },
  },
  plugins: [],
};
