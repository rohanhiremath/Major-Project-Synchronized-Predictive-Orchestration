/**
 * SimulationPanel: Integrates pod grid, traffic chart, and response time chart for one HPA.
 * Color-coded for Reactive (amber) or Predictive (teal).
 * Memoized for performance.
 * Charts are lazy-loaded via React.lazy() to reduce initial bundle.
 */

import React, { useMemo, Suspense, lazy } from 'react'
import { PodGrid } from './PodGrid'
import { ChartTextAlternative } from './ChartTextAlternative'
import type { TimelineRow } from '../engine'

// Lazy-load chart components to reduce initial bundle size
const TrafficChart = lazy(() => import('./TrafficChart').then(m => ({ default: m.TrafficChart })))
const ResponseTimeChart = lazy(() => import('./ResponseTimeChart').then(m => ({ default: m.ResponseTimeChart })))

interface SimulationPanelProps {
  title: string // "Reactive" or "Predictive"
  color: 'reactive' | 'predictive'
  timeline: TimelineRow[]
  currentTime: number
  slaMs: number
}

export const SimulationPanel = React.memo(function SimulationPanel({
  title,
  color,
  timeline,
  currentTime,
  slaMs,
}: SimulationPanelProps): React.ReactElement {
  // Get current state from timeline
  const currentRow = useMemo(() => {
    if (currentTime >= 0 && currentTime < timeline.length) {
      return timeline[currentTime]
    }
    return null
  }, [timeline, currentTime])

  const borderColor = color === 'reactive' ? 'border-reactive-200 dark:border-reactive-800' : 'border-predictive-200 dark:border-predictive-800'
  const headerBg = color === 'reactive' ? 'bg-reactive-50 dark:bg-reactive-900/20' : 'bg-predictive-50 dark:bg-predictive-900/20'
  const badgeColor = color === 'reactive' ? 'bg-reactive-100 dark:bg-reactive-900 text-reactive-900 dark:text-reactive-100' : 'bg-predictive-100 dark:bg-predictive-900 text-predictive-900 dark:text-predictive-100'

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl border-2 ${borderColor} overflow-hidden`}>
      {/* Header */}
      <div className={`${headerBg} px-6 py-4 border-b border-gray-200 dark:border-gray-700`}>
        <div className="flex items-center gap-3">
          <div className={`w-4 h-4 rounded-full ${color === 'reactive' ? 'bg-reactive-600' : 'bg-predictive-600'}`} />
          <h3 className="font-bold text-lg">{title}</h3>
          <span className={`ml-auto text-xs font-semibold px-2 py-1 rounded-full ${badgeColor}`}>
            {color === 'reactive' ? 'Reacts after' : 'Predicts early'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Pod grid */}
        {currentRow && (
          <PodGrid
            ready={currentRow.ready}
            starting={currentRow.starting}
            color={color}
          />
        )}

        {/* Traffic chart - lazy loaded */}
        <div>
          <Suspense fallback={<div className="bg-gray-100 dark:bg-gray-700 rounded h-64 animate-pulse" />}>
            <TrafficChart
              data={timeline}
              currentTime={currentTime}
              color={color}
              height={200}
            />
          </Suspense>
          <ChartTextAlternative
            timeline={timeline}
            chartType="traffic"
            color={color}
          />
        </div>

        {/* Response time chart - lazy loaded */}
        <div>
          <Suspense fallback={<div className="bg-gray-100 dark:bg-gray-700 rounded h-48 animate-pulse" />}>
            <ResponseTimeChart
              data={timeline}
              currentTime={currentTime}
              slaMs={slaMs}
              color={color}
              height={150}
            />
          </Suspense>
          <ChartTextAlternative
            timeline={timeline}
            chartType="responseTime"
            color={color}
          />
        </div>
      </div>
    </div>
  )
})
