/**
 * SharedMetricsCounter: Centered row between panels showing key metrics.
 * Displays: Pods, Response Time, Slow-page seconds for both Reactive and Predictive.
 */

import React, { useMemo } from 'react'
import type { TimelineRow } from '../engine'

interface SharedMetricsCounterProps {
  reactiveTimeline: TimelineRow[]
  predictiveTimeline: TimelineRow[]
  currentTime: number
  slaMs: number
}

interface MetricDisplay {
  label: string
  reactiveValue: string | number
  predictiveValue: string | number
  unit: string
  delta?: string // e.g., "-41s faster"
  deltaColor?: 'green' | 'red' | 'neutral'
}

export const SharedMetricsCounter = React.memo(function SharedMetricsCounter({
  reactiveTimeline,
  predictiveTimeline,
  currentTime,
  slaMs,
}: SharedMetricsCounterProps): React.ReactElement {
  const metrics = useMemo((): MetricDisplay[] => {
    const reactiveRow = reactiveTimeline[currentTime]
    const predictiveRow = predictiveTimeline[currentTime]

    if (!reactiveRow || !predictiveRow) {
      return []
    }

    // Pod count
    const reactivePods = reactiveRow.total
    const predictivePods = predictiveRow.total
    const podDelta = predictivePods - reactivePods

    // Response time (p95)
    const reactiveRespMs = Math.round(reactiveRow.responseTimePercentiles.p95)
    const predictiveRespMs = Math.round(predictiveRow.responseTimePercentiles.p95)
    const respDelta = reactiveRespMs - predictiveRespMs

    // Slow seconds (cumulative from start to current, counting p95 violations)
    let reactiveSlow = 0
    let predictiveSlow = 0
    for (let i = 0; i <= currentTime && i < reactiveTimeline.length; i++) {
      if (reactiveTimeline[i].violation) reactiveSlow++
      if (predictiveTimeline[i].violation) predictiveSlow++
    }
    const slowDelta = reactiveSlow - predictiveSlow

    return [
      {
        label: 'Server Instances',
        reactiveValue: reactivePods,
        predictiveValue: predictivePods,
        unit: 'pods',
        delta: podDelta !== 0 ? `${podDelta > 0 ? '+' : ''}${podDelta}` : undefined,
        deltaColor: podDelta > 0 ? 'red' : podDelta < 0 ? 'green' : 'neutral',
      },
      {
        label: 'p95 Response Time',
        reactiveValue: reactiveRespMs,
        predictiveValue: predictiveRespMs,
        unit: 'ms',
        delta: respDelta > 0 ? `${respDelta}ms faster` : respDelta < 0 ? `${Math.abs(respDelta)}ms slower` : undefined,
        deltaColor: respDelta > 0 ? 'green' : respDelta < 0 ? 'red' : 'neutral',
      },
      {
        label: 'Slow Pages (p95 > SLA)',
        reactiveValue: reactiveSlow,
        predictiveValue: predictiveSlow,
        unit: 's',
        delta: slowDelta > 0 ? `${slowDelta}s fewer` : slowDelta < 0 ? `${Math.abs(slowDelta)}s more` : undefined,
        deltaColor: slowDelta > 0 ? 'green' : slowDelta < 0 ? 'red' : 'neutral',
      },
    ]
  }, [reactiveTimeline, predictiveTimeline, currentTime, slaMs])

  if (metrics.length === 0) {
    return <div className="h-24" />
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {metrics.map((metric) => (
          <div key={metric.label} className="text-center">
            <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold mb-4">
              {metric.label}
            </p>

            {/* Comparison display */}
            <div className="flex items-end justify-center gap-4">
              {/* Reactive */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-lg bg-reactive-100 dark:bg-reactive-900/30 flex items-center justify-center mb-2">
                  <span className="text-lg font-bold text-reactive-900 dark:text-reactive-100">
                    {metric.reactiveValue}
                  </span>
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">Reactive</span>
              </div>

              {/* Delta indicator */}
              {metric.delta && (
                <div
                  className={`flex flex-col items-center ${
                    metric.deltaColor === 'green'
                      ? 'text-predictive-600 dark:text-predictive-400'
                      : metric.deltaColor === 'red'
                        ? 'text-violation-600 dark:text-violation-400'
                        : 'text-gray-500'
                  }`}
                >
                  {metric.deltaColor === 'green' ? (
                    <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 111.414 1.414L7.414 8l3.293 3.293a1 1 0 11-1.414 1.414l-4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : metric.deltaColor === 'red' ? (
                    <svg className="w-5 h-5 mb-1" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 12l-3.293-3.293a1 1 0 111.414-1.414l4 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : null}
                  <span className="text-xs font-semibold text-center">{metric.delta}</span>
                </div>
              )}

              {/* Predictive */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-lg bg-predictive-100 dark:bg-predictive-900/30 flex items-center justify-center mb-2 ring-2 ring-predictive-200 dark:ring-predictive-800">
                  <span className="text-lg font-bold text-predictive-900 dark:text-predictive-100">
                    {metric.predictiveValue}
                  </span>
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">PreSync</span>
              </div>
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-500 mt-2">{metric.unit}</span>
          </div>
        ))}
      </div>
    </div>
  )
})
