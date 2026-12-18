/**
 * PodStateLegend: Displays the color-coded meaning of pod states and timeline events.
 * Shows pod states: Ready (serving), Starting (booting)
 * Shows timeline events: Spike (load detected), Violation (too slow), Recovery (scaling down)
 */

import React from 'react'

interface LegendItem {
  label: string
  description: string
  color: string
  darkColor: string
  type: 'state' | 'event'
}

const legendItems: LegendItem[] = [
  // Pod states
  {
    type: 'state',
    label: 'Ready',
    description: 'Server is serving requests',
    color: 'bg-predictive-600',
    darkColor: 'dark:bg-predictive-400',
  },
  {
    type: 'state',
    label: 'Starting',
    description: 'Server booting up (pulsing)',
    color: 'bg-predictive-300',
    darkColor: 'dark:bg-predictive-500',
  },
  // Timeline events
  {
    type: 'event',
    label: 'Spike',
    description: 'Traffic surge detected',
    color: 'bg-reactive-600',
    darkColor: 'dark:bg-reactive-400',
  },
  {
    type: 'event',
    label: 'Violation',
    description: 'Service too slow for users',
    color: 'bg-violation-500',
    darkColor: 'dark:bg-violation-500',
  },
  {
    type: 'event',
    label: 'Recovery',
    description: 'Response time back to normal',
    color: 'bg-predictive-600',
    darkColor: 'dark:bg-predictive-400',
  },
]

export function PodStateLegend(): React.ReactElement {
  const states = legendItems.filter((item) => item.type === 'state')
  const events = legendItems.filter((item) => item.type === 'event')

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-5">
      {/* Pod states section */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">
          Server instances
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {states.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <div className={`w-5 h-5 rounded-sm flex-shrink-0 mt-0.5 ${item.color} ${item.darkColor}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-50">{item.label}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* Timeline events section */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">
          Timeline events
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {events.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <div className={`w-5 h-5 rounded-sm flex-shrink-0 mt-0.5 ${item.color} ${item.darkColor}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-gray-50">{item.label}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
