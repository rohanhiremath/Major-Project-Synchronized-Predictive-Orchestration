/**
 * ChartTextAlternative: Provides accessible table representation of chart data.
 * Screen readers and users who toggle "View as table" see structured data.
 */

import React, { useState } from 'react'
import type { TimelineRow } from '../engine'

interface ChartTextAlternativeProps {
  timeline: TimelineRow[]
  chartType: 'traffic' | 'responseTime'
  color: 'reactive' | 'predictive'
}

export function ChartTextAlternative({
  timeline,
  chartType,
  color,
}: ChartTextAlternativeProps): React.ReactElement | null {
  const [showTable, setShowTable] = useState(false)

  if (chartType === 'traffic') {
    return (
      <div className="mt-4">
        <button
          onClick={() => setShowTable(!showTable)}
          className="text-sm font-semibold text-predictive-600 hover:text-predictive-700 dark:hover:text-predictive-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-predictive-500 p-2 rounded"
          aria-expanded={showTable}
          aria-controls={`traffic-table-${color}`}
        >
          {showTable ? '▼' : '▶'} View as table
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto">
            <table
              id={`traffic-table-${color}`}
              className="w-full text-sm border-collapse border border-gray-300 dark:border-gray-600"
            >
              <caption className="sr-only">
                Traffic vs Capacity over time for {color} cluster
              </caption>
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Time (s)
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Traffic (req/s)
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Capacity (req/s)
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Utilization (%)
                  </th>
                </tr>
              </thead>
              <tbody>
                {timeline.slice(0, 20).map((row) => (
                  <tr key={row.t} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {row.t}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {row.traffic.toFixed(0)}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {row.capacity.toFixed(0)}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {((row.utilization || 0) * 100).toFixed(0)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Showing first 20 seconds of {timeline.length} total
            </p>
          </div>
        )}

        {/* Aria description for screen readers */}
        <div className="sr-only">
          Traffic chart for {color} cluster: {timeline[timeline.length - 1].traffic.toFixed(0)} peak
          requests per second, capacity {timeline[timeline.length - 1].capacity.toFixed(0)} req/s
        </div>
      </div>
    )
  }

  if (chartType === 'responseTime') {
    return (
      <div className="mt-4">
        <button
          onClick={() => setShowTable(!showTable)}
          className="text-sm font-semibold text-predictive-600 hover:text-predictive-700 dark:hover:text-predictive-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-predictive-500 p-2 rounded"
          aria-expanded={showTable}
          aria-controls={`response-table-${color}`}
        >
          {showTable ? '▼' : '▶'} View as table
        </button>

        {showTable && (
          <div className="mt-3 overflow-x-auto">
            <table
              id={`response-table-${color}`}
              className="w-full text-sm border-collapse border border-gray-300 dark:border-gray-600"
            >
              <caption className="sr-only">
                Response time over time for {color} cluster (SLA: 200ms)
              </caption>
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Time (s)
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    Response (ms)
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 p-2 text-left">
                    SLA Violation
                  </th>
                </tr>
              </thead>
              <tbody>
                {timeline.slice(0, 20).map((row) => (
                  <tr
                    key={row.t}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-800 ${
                      row.violation ? 'bg-violation-50 dark:bg-violation-900/20' : ''
                    }`}
                  >
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {row.t}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2 font-mono">
                      {row.responseTime.toFixed(0)}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2">
                      {row.violation ? 'Yes' : 'No'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Showing first 20 seconds of {timeline.length} total
            </p>
          </div>
        )}

        {/* Aria description for screen readers */}
        <div className="sr-only">
          Response time chart for {color} cluster: peak {Math.max(...timeline.map((r) => r.responseTime)).toFixed(
            0,
          )}ms,
          SLA violations ({timeline.filter((r) => r.violation).length} seconds)
        </div>
      </div>
    )
  }

  return null
}
