/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Primary teal used by buttons, table headers, logo tile
        teal: {
          50: '#EAF6F4',
          100: '#D3EDE8',
          200: '#A7DBD2',
          300: '#6FC3B6',
          400: '#2FA694',
          500: '#12907E',
          600: '#0D8B79', // primary action
          700: '#0F7A6B',
          800: '#116055',
          900: '#0E4A40',
        },
        // Sidebar gradient stops
        sidebar: {
          from: '#134B41',
          to: '#0A2F28',
          active: '#1D6A5C',
          hover: '#17564A',
          label: '#7FA9A0',
          text: '#D8E8E4',
        },
        ink: {
          900: '#0F2E2A', // page titles
          800: '#1F2A37',
          700: '#374151',
          600: '#5B6B7A',
          500: '#8A99A8',
        },
        label: '#2A5580', // navy field labels on detail screens
        page: '#F4F7F8',
        line: '#E7EDEF',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'Monaco', 'monospace'],
        arabic: [
          'IBM Plex Sans Arabic',
          'Segoe UI',
          'Tahoma',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 40, 34, 0.04), 0 1px 3px 0 rgba(16, 40, 34, 0.04)',
        tooltip: '0 10px 32px -4px rgba(12, 35, 30, 0.28), 0 4px 10px -2px rgba(12, 35, 30, 0.12)',
        modal: '0 20px 48px -8px rgba(12, 35, 30, 0.35)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
}
