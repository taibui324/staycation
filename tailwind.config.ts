import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rausch: {
          DEFAULT: '#FF5A5F',
          hover: '#E54E54',
          light: '#FFF1F1',
        },
        // Greys — Airbnb warm palette
        gray: {
          50:  '#FAFAFA',
          100: '#F7F7F7',
          200: '#EBEBEB',
          300: '#D4D4D4',
          400: '#AFAFAF',
          500: '#767676',
          600: '#484848',
          700: '#222222',
          800: '#1A1A1A',
          900: '#0D0D0D',
        },
        // Platforms
        airbnb:     '#FF385C',
        booking:    '#003580',
        instagram:  '#E4405F',
        facebook:   '#1877F2',
        tiktok:     '#000000',
        // Semantic
        success: '#008A05',
        warning: '#B54708',
        error:   '#C13515',
        // Categories
        content:    '#10B981',
        operations: '#F59E0B',
        review:     '#8B5CF6',
      },
      borderRadius: {
        sm:  '4px',
        md:  '8px',
        lg:  '12px',
        xl:  '16px',
        '2xl': '24px',
      },
      boxShadow: {
        card:     '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        dropdown: '0 10px 40px rgba(0, 0, 0, 0.12)',
        sm:  '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md:  '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        lg:  '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        xl:  '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      },
      spacing: {
        sidebar: '240px',
        'sidebar-collapsed': '64px',
        'detail-panel': '400px',
        'bottom-nav': '64px',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      transitionDuration: {
        fast:   '150ms',
        normal: '250ms',
        slow:   '400ms',
      },
    },
  },
  plugins: [],
} satisfies Config
