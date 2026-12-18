/**
 * ResultsCard: Displays headline verdict and three key metrics with delta badges.
 * Shows slow-page seconds, peak wait time, and server cost with simple bars.
 */

import React, { useMemo } from 'react'
import { METRICS_LABELS } from '../content'
import type { ClusterMetrics, ComparisonMetrics } from '../engine'

interface ResultsCardProps {
  headline: string // From compare()
  reactiveMetrics: ClusterMetrics
  predictiveMetrics: ClusterMetrics
  comparisonMetrics: ComparisonMetrics
}

interface MetricRow {
  label: string
  description: string
  reactiveValue: number
  predictiveValue: number
  unit: string
  formatValue: (val: number) => string
  delta: number // positive = predictive better (for slowSeconds, peakWait), or negative (for cost)
  deltaLabel: string
  isBetter: boolean // true if predictive is better
}

export const ResultsCard = React.memo(function ResultsCard({
  headline,
  reactiveMetrics,
  predictiveMetrics,
  comparisonMetrics,
}: ResultsCardProps): React.ReactElement {
  const metrics = useMemo((): MetricRow[] => {
    const slowDelta = comparisonMetrics.deltaSlowSeconds
    const peakDelta = comparisonMetrics.deltaPeakResponseMs
    const costDelta = comparisonMetrics.deltaPodSeconds

    return [
      {
        label: METRICS_LABELS.slowSeconds.label,
        description: METRICS_LABELS.slowSeconds.description,
        reactiveValue: reactiveMetrics.slowSeconds,
        predictiveValue: predictiveMetrics.slowSeconds,
        unit: 's',
        formatValue: (val) => `${Math.round(val)}s`,
        delta: slowDelta,
        deltaLabel: slowDelta > 0 ? `${slowDelta}s fewer` : slowDelta < 0 ? `${Math.abs(slowDelta)}s more` : 'Tie',
        isBetter: slowDelta > 0,
      },
      {
        label: METRICS_LABELS.peakWait.label,
        description: METRICS_LABELS.peakWait.description,
        reactiveValue: reactiveMetrics.peakResponseMs,
        predictiveValue: predictiveMetrics.peakResponseMs,
        unit: 'ms',
        formatValue: (val) => `${Math.round(val)}ms`,
        delta: peakDelta,
        deltaLabel: peakDelta > 0 ? `${Math.round(peakDelta)}ms faster` : peakDelta < 0 ? `${Math.round(Math.abs(peakDelta))}ms slower` : 'Tie',
        isBetter: peakDelta > 0,
      },
      {
        label: METRICS_LABELS.cost.label,
        description: METRICS_LABELS.cost.description,
        reactiveValue: reactiveMetrics.podSeconds,
        predictiveValue: predictiveMetrics.podSeconds,
        unit: 'pod-s',
        formatValue: (val) => `${Math.round(val)}`,
        delta: -costDelta, // Flip: negative cost is better (fewer pods)
        deltaLabel: costDelta < 0 ? `${Math.round(Math.abs(costDelta))} cheaper` : costDelta > 0 ? `${Math.round(costDelta)} more` : 'Tie',
        isBetter: costDelta < 0,
      },
    ]
  }, [reactiveMetrics, predictiveMetrics, comparisonMetrics])

  // Find max value for scaling bars
  const maxValue = useMemo(() => {
    return Math.max(
      ...metrics.map((m) => Math.max(m.reactiveValue, m.predictiveValue)),
    )
  }, [metrics])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 space-y-8">
      {/* Headline */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">
          Results
        </h2>
        <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
          {headline}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-8">
        {metrics.map((metric, idx) => (
          <div key={idx} className="space-y-3">
            {/* Label and description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-50">
                  {metric.label}
                </h3>
                {metric.delta !== 0 && (
                  <span
                    className={`text-sm font-semibold px-3 py-1 rounded-full ${
                      metric.isBetter
                        ? 'bg-predictive-100 dark:bg-predictive-900 text-predictive-900 dark:text-predictive-100'
                        : 'bg-violation-100 dark:bg-violation-900 text-violation-900 dark:text-violation-100'
                    }`}
                  >
                    {metric.isBetter ? '+' : '-'} {metric.deltaLabel}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {metric.description}
              </p>
            </div>

            {/* Bar comparison */}
            <div className="space-y-2">
              {/* Reactive bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-reactive-900 dark:text-reactive-100">
                    Reactive
                  </span>
                  <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
                    {metric.formatValue(metric.reactiveValue)}
                  </span>
                </div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-reactive-600 transition-all"
                    style={{
                      width: `${maxValue > 0 ? (metric.reactiveValue / maxValue) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Predictive bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-predictive-900 dark:text-predictive-100">
                    PreSync
                  </span>
                  <span className="text-sm font-mono text-gray-600 dark:text-gray-400">
                    {metric.formatValue(metric.predictiveValue)}
                  </span>
                </div>
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ring-2 ring-predictive-200 dark:ring-predictive-800">
                  <div
                    className="h-full bg-predictive-600 transition-all"
                    style={{
                      width: `${maxValue > 0 ? (metric.predictiveValue / maxValue) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Key Insight */}
      <div className="bg-predictive-50 dark:bg-predictive-900/20 border border-predictive-200 dark:border-predictive-800 rounded-lg p-4">
        <p className="text-sm text-predictive-900 dark:text-predictive-100">
          <span className="font-semibold">Key insight:</span> PreSync traded a small increase in
          infrastructure cost for a significant reduction in user-facing slowness. This tradeoff is typically worthwhile
          when user experience is prioritized.
        </p>
      </div>
    </div>
  )
})
