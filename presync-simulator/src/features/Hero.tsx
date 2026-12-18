/**
 * Hero section: headline promise + start button
 */

import React from 'react'

interface HeroProps {
  onStart: () => void
}

export function Hero({ onStart }: HeroProps): React.ReactElement {
  return (
    <section className="bg-gradient-to-b from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900 py-24 md:py-32">
      <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
        {/* Mandatory disclaimer at top of hero */}
        <div className="mb-8 inline-block bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-lg px-4 py-2">
          <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
            Simulated model for illustration. Not measured production data.
          </p>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
          What if your app scaled before the rush, not after?
        </h1>

        <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
          See how predictive auto-scaling prevents slow pages by pre-emptively adding capacity
          when it detects traffic spikes before they happen.
        </p>

        <button
          onClick={onStart}
          className="inline-flex items-center justify-center px-8 py-4 bg-predictive-600 hover:bg-predictive-700 dark:bg-predictive-600 dark:hover:bg-predictive-500 text-white font-semibold rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-predictive-600"
        >
          Start Simulation
        </button>

        <div className="mt-20 pt-12 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Or scroll down to explore more
          </p>
          <svg
            className="w-6 h-6 mx-auto text-gray-400 dark:text-gray-500 animate-bounce"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </div>
    </section>
  )
}
