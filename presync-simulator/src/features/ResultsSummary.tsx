/**
 * Results summary with ResultsCard, WhyItHappened, and Glossary
 */

import React, { Suspense, lazy } from 'react'
import { DisclaimerBanner } from '../components/DisclaimerBanner'
import { ResultsCard } from '../components/ResultsCard'
import { WhyItHappened } from '../components/WhyItHappened'
import { LIMITATIONS_NOTE } from '../content'
import { useSimulation } from '../context/SimulationContext'

// Lazy-load GlossaryPanel to reduce initial bundle
const GlossaryPanel = lazy(() => import('../components/GlossaryPanel').then(m => ({ default: m.GlossaryPanel })))

interface ResultsSummaryProps {
  scenario: string
  onPlayAgain: () => void
  onTryNewScenario: () => void
}

export function ResultsSummary({
  scenario,
  onPlayAgain,
  onTryNewScenario,
}: ResultsSummaryProps): React.ReactElement {
  const { reactiveMetrics, predictiveMetrics, comparisonMetrics, summaryText } = useSimulation()

  if (!reactiveMetrics || !predictiveMetrics || !comparisonMetrics) {
    return (
      <section className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16">
        <DisclaimerBanner />
        <div className="max-w-6xl mx-auto px-6 md:px-12 mt-12 text-center">
          <p className="text-gray-600 dark:text-gray-400">Loading results...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-gray-50 dark:bg-gray-900 py-16">
      <DisclaimerBanner />

      <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-12">
        {/* Title */}
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-2">Results</h2>
          <p className="text-gray-600 dark:text-gray-400">Scenario: {scenario}</p>
        </div>

        {/* Results Card with metrics and delta badges */}
        <ResultsCard
          headline={
            summaryText ||
            'PreSync outperformed Reactive on user-facing latency.'
          }
          reactiveMetrics={reactiveMetrics}
          predictiveMetrics={predictiveMetrics}
          comparisonMetrics={comparisonMetrics}
        />

        {/* Why It Happened */}
        <WhyItHappened />

        {/* Limitations note */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
          <p className="text-sm text-amber-900 dark:text-amber-100 font-medium">
            {LIMITATIONS_NOTE}
          </p>
        </div>

        {/* Glossary */}
        <div>
          <h3 className="text-2xl font-bold mb-6">Key terms</h3>
          <Suspense fallback={<div className="animate-pulse space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded" />
            ))}
          </div>}>
            <GlossaryPanel />
          </Suspense>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-center pt-4">
          <button
            onClick={onPlayAgain}
            className="px-8 py-3 bg-predictive-600 text-white rounded-lg font-semibold hover:bg-predictive-700 transition-colors focus-visible:ring-2 focus-visible:ring-predictive-500"
          >
            Play Again
          </button>
          <button
            onClick={onTryNewScenario}
            className="px-8 py-3 bg-gray-200 dark:bg-gray-700 text-gray-950 dark:text-gray-50 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors focus-visible:ring-2 focus-visible:ring-gray-400"
          >
            Try a Different Scenario
          </button>
        </div>
      </div>
    </section>
  )
}
