/**
 * Plausible Analytics integration
 * Privacy-first, no cookies, no personal data collection
 * Enabled via VITE_PLAUSIBLE_ENABLED environment variable
 */

const PLAUSIBLE_ENABLED = import.meta.env.VITE_PLAUSIBLE_ENABLED === 'true'
const PLAUSIBLE_DOMAIN = (import.meta.env.VITE_PLAUSIBLE_DOMAIN || 'presync-simulator.vercel.app') as string

/**
 * Initialize Plausible analytics
 * Only loads if VITE_PLAUSIBLE_ENABLED is set to 'true'
 */
export function initPlausible(): void {
  if (!PLAUSIBLE_ENABLED) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[Analytics] Plausible disabled (set VITE_PLAUSIBLE_ENABLED=true to enable)')
    }
    return
  }

  const script = document.createElement('script')
  script.defer = true
  script.async = true
  script.setAttribute('data-domain', PLAUSIBLE_DOMAIN)
  script.src = 'https://plausible.io/js/script.js'

  // Handle script load
  script.onload = () => {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[Analytics] Plausible initialized for domain:', PLAUSIBLE_DOMAIN)
    }
  }

  script.onerror = () => {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[Analytics] Failed to load Plausible script')
    }
  }

  document.head.appendChild(script)
}

/**
 * Track a custom event (e.g., simulation started, scenario selected)
 * Only sends if Plausible is enabled
 */
export function trackEvent(eventName: string, props?: Record<string, string | number>): void {
  if (!PLAUSIBLE_ENABLED) {
    return
  }

  // Check if window.plausible exists
  if (typeof window !== 'undefined' && 'plausible' in window) {
    const plausible = window.plausible as (eventName: string, opts?: { props?: Record<string, string | number> }) => void
    plausible(eventName, { props })
  }
}

/**
 * Extend window to include plausible type
 */
declare global {
  interface Window {
    plausible?: (eventName: string, opts?: { props?: Record<string, string | number> }) => void
  }
}
