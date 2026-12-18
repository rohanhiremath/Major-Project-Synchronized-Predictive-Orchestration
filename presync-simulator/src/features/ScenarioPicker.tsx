/**
 * Scenario picker with visual cards and tiny sparklines
 */

import React from 'react'
import { CSVUploader } from '@/components/CSVUploader'
import { useSimulation } from '@/context/SimulationContext'

interface ScenarioPickerProps {
  onSelect: (scenario: string) => void
}

const scenarios = [
  {
    id: 'steady',
    title: 'Steady traffic',
    description: 'Constant baseline traffic with no spikes or patterns.',
  },
  {
    id: 'spike',
    title: 'Sudden Spike',
    description: 'Traffic jumps to 5x baseline in 10 seconds, holds for 2 minutes, then falls.',
  },
  {
    id: 'ramp',
    title: 'Gradual Ramp',
    description: 'Traffic gradually increases to 4x baseline over 5 minutes, holds, then recedes.',
  },
  {
    id: 'wave',
    title: 'Daily Wave',
    description: 'Traffic oscillates between 1x and 4x baseline with a smooth, repeating pattern.',
  },
  {
    id: 'double-spike',
    title: 'Double Spike',
    description: 'Two separate spikes (4x) separated by 5 minutes of normal traffic.',
  },
  {
    id: 'unpredictable',
    title: 'Unpredictable Day',
    description: 'Autocorrelated baseline with random heavy-tailed spikes, modeling real-world variability.',
  },
]

export function ScenarioPicker({ onSelect }: ScenarioPickerProps): React.ReactElement {
  const { importedTrafficData } = useSimulation()

  const handleUploadSuccess = () => {
    onSelect('imported')
  }

  return (
    <div className="space-y-8">
      {/* Scenario cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        {scenarios.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => onSelect(scenario.id)}
            className="text-left p-6 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-predictive-600 dark:hover:border-predictive-500 hover:shadow-lg dark:hover:shadow-lg/20 transition-all focus-visible:ring-2 focus-visible:ring-predictive-600"
          >
            <h3 className="font-semibold text-lg mb-2">{scenario.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {scenario.description}
            </p>
            {/* Tiny sparkline placeholder */}
            <div className="h-12 bg-gradient-to-r from-predictive-100 to-predictive-50 dark:from-predictive-900 dark:to-predictive-800 rounded-lg flex items-end gap-1 p-2">
              {/* SVG sparkline would go here */}
              <div className="flex-1 h-4 bg-predictive-300 dark:bg-predictive-600 rounded-sm opacity-70" />
              <div className="flex-1 h-6 bg-predictive-400 dark:bg-predictive-500 rounded-sm" />
              <div className="flex-1 h-5 bg-predictive-300 dark:bg-predictive-600 rounded-sm opacity-70" />
              <div className="flex-1 h-7 bg-predictive-500 dark:bg-predictive-400 rounded-sm" />
              <div className="flex-1 h-4 bg-predictive-300 dark:bg-predictive-600 rounded-sm opacity-70" />
            </div>
          </button>
        ))}
      </div>

      {/* CSV uploader section */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
        <h3 className="text-lg font-semibold mb-4">Or upload your own data</h3>
        <CSVUploader onSuccess={handleUploadSuccess} />

        {/* Show selected data status */}
        {importedTrafficData && (
          <div className="mt-4 p-4 bg-predictive-50 dark:bg-predictive-900/20 rounded-lg border border-predictive-200 dark:border-predictive-800">
            <p className="text-sm text-predictive-900 dark:text-predictive-100">
              Your data loaded ({importedTrafficData.length} data points)
            </p>
            <button
              onClick={() => onSelect('imported')}
              className="mt-2 text-sm font-medium text-predictive-600 dark:text-predictive-400 hover:text-predictive-700 dark:hover:text-predictive-300 underline"
            >
              Simulate with this data →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
