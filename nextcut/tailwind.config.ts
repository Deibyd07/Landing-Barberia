import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'nc-bg':          '#060609',
        'nc-bg-sec':      '#0d0d14',
        'nc-accent':      '#dbb765',
        'nc-accent-lt':   '#e8cc85',
        'nc-accent-dk':   '#bc9842',
        'nc-text':        '#fdfcf9',
        'nc-text-sec':    '#a8a8ba',
        'nc-text-muted':  '#7a7a8f',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Times New Roman', 'serif'],
        body:    ['var(--font-manrope)',   'Helvetica Neue',  'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        chip: '12px',
        pill: '999px',
      },
      boxShadow: {
        glow:  '0 0 35px rgba(219,183,101,0.3)',
        card:  '0 12px 40px rgba(0,0,0,0.6)',
        deep:  '0 8px 32px rgba(0,0,0,0.2)',
      },
    },
  },
  plugins: [],
}

export default config
