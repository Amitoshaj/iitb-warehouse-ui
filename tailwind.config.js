/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        warehouse: {
          navy: '#0f172a',
          dark: '#1e293b',
          card: '#ffffff',
          bg: '#f8fafc',
          free: '#16a34a',
          'free-bg': '#f0fdf4',
          'free-border': '#86efac',
          occupied: '#dc2626',
          'occupied-bg': '#fef2f2',
          'occupied-border': '#fca5a5',
          transfer: '#d97706',
          'transfer-bg': '#fffbeb',
          'transfer-border': '#fcd34d',
        }
      }
    },
  },
  plugins: [],
}
