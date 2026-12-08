import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0B1B3A',
          50: '#EEF2F8',
          100: '#D4DFEE',
          200: '#A9BFDD',
          300: '#7D9FCC',
          400: '#4E7AB8',
          500: '#2D5894',
          600: '#1D3E6E',
          700: '#132C52',
          800: '#0B1B3A',
          900: '#071228',
        },
        teal: {
          DEFAULT: '#14B8A6',
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        amber: {
          DEFAULT: '#F59E0B',
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        background: 'var(--bg-background)',
        surface: 'var(--bg-surface)',
        'surface-elevated': 'var(--bg-surface-elevated)',
        'text-main': 'var(--text-main)',
        'text-muted': 'var(--text-muted)',
        border: 'var(--border-color)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: '#FFFFFF',
        },
        highlight: {
          DEFAULT: 'var(--color-highlight)',
          foreground: '#0B1B3A',
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      borderRadius: {
        card: '20px',
        control: '12px',
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(11, 27, 58, 0.06), 0 1px 4px -1px rgba(11, 27, 58, 0.04)',
        card: '0 8px 30px -6px rgba(11, 27, 58, 0.08), 0 2px 8px -2px rgba(11, 27, 58, 0.04)',
        float: '0 20px 45px -12px rgba(11, 27, 58, 0.16), 0 4px 16px -4px rgba(20, 184, 166, 0.12)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        float: 'float 5s ease-in-out infinite',
      },
    },
  },
  plugins: [animate],
}

export default config
