import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // ── Override Tailwind's built-in gray entirely ────────────────────────────
    // We define our own scale so dark: variants work predictably.
    // Every token matches design.md exactly.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#ffffff',
      black: '#000000',

      // ── Neutral gray scale (design.md) ─────────────────────────────────────
      gray: {
        50:  'var(--color-gray-50)',
        100: 'var(--color-gray-100)',
        200: 'var(--color-gray-200)',
        400: 'var(--color-gray-400)',
        700: 'var(--color-gray-700)',
        950: 'var(--color-gray-950)',
      },

      // ── Reactive — Amber ────────────────────────────────────────────────────
      reactive: {
        100: 'var(--color-reactive-100)',
        400: 'var(--color-reactive-400)',
        600: 'var(--color-reactive-600)',
        900: 'var(--color-reactive-900)',
      },

      // ── Predictive — Teal ───────────────────────────────────────────────────
      predictive: {
        100: 'var(--color-predictive-100)',
        400: 'var(--color-predictive-400)',
        600: 'var(--color-predictive-600)',
        900: 'var(--color-predictive-900)',
      },

      // ── Violation — Red (SLA only) ──────────────────────────────────────────
      violation: {
        100: 'var(--color-violation-100)',
        500: 'var(--color-violation-500)',
        700: 'var(--color-violation-700)',
      },
    },

    extend: {
      // ── Typography ───────────────────────────────────────────────────────────
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      fontSize: {
        body:    ['1rem',      { lineHeight: '1.6', fontWeight: '400' }],
        label:   ['0.875rem',  { lineHeight: '1.4', fontWeight: '500' }],
        tooltip: ['0.8125rem', { lineHeight: '1.5', fontWeight: '400' }],
        h1:      ['2rem',      { lineHeight: '1.2', fontWeight: '700' }],
        h2:      ['1.5rem',    { lineHeight: '1.3', fontWeight: '700' }],
        h3:      ['1.25rem',   { lineHeight: '1.3', fontWeight: '600' }],
      },

      // ── Layout ───────────────────────────────────────────────────────────────
      maxWidth: {
        content: '75rem', // 1200 px
      },

      // ── Border radius ────────────────────────────────────────────────────────
      borderRadius: {
        card: '0.75rem', // 12 px
        btn:  '0.5rem',  //  8 px
      },

      // ── Box shadows ──────────────────────────────────────────────────────────
      boxShadow: {
        card:       '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.12)',
      },
    },
  },
  plugins: [],
}

export default config
