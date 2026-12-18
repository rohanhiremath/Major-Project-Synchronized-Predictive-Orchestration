/**
 * Design-system color tokens for use in JS/TS (e.g., Recharts stroke props).
 *
 * These reference CSS custom properties so they automatically reflect the
 * active theme (light or dark) at runtime.  Pass them to Recharts like:
 *
 *   <Line stroke={colors.reactive600} />
 *
 * They resolve to the correct hex at the moment the chart renders.
 */

export const colors = {
  // Neutral
  gray50:  'var(--color-gray-50)',
  gray100: 'var(--color-gray-100)',
  gray200: 'var(--color-gray-200)',
  gray400: 'var(--color-gray-400)',
  gray700: 'var(--color-gray-700)',
  gray950: 'var(--color-gray-950)',

  // Reactive — Amber
  reactive100: 'var(--color-reactive-100)',
  reactive400: 'var(--color-reactive-400)',
  reactive600: 'var(--color-reactive-600)',
  reactive900: 'var(--color-reactive-900)',

  // Predictive — Teal
  predictive100: 'var(--color-predictive-100)',
  predictive400: 'var(--color-predictive-400)',
  predictive600: 'var(--color-predictive-600)',
  predictive900: 'var(--color-predictive-900)',

  // Violation — Red (SLA only)
  violation100: 'var(--color-violation-100)',
  violation500: 'var(--color-violation-500)',
  violation700: 'var(--color-violation-700)',
} as const

export type ColorToken = keyof typeof colors
