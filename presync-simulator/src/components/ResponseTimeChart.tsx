/**
 * ResponseTimeChart: Line chart showing p95 with p50-p99 confidence band and SLA threshold.
 * - p95 is the main line (orange or teal depending on HPA type)
 * - p50-p99 band is shaded to show the range of response times
 * - Violations (p95 > SLA) are marked with red regions
 * Uses Recharts. Memoized for performance.
 */

import React, { useMemo } from 'react'
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import type { TimelineRow } from '../engine'

interface ResponseTimeChartProps {
  data: TimelineRow[]
  currentTime: number
  slaMs: number // SLA threshold in milliseconds
  color: 'reactive' | 'predictive'
  height?: number
}

export const ResponseTimeChart = React.memo(function ResponseTimeChart({
  data,
  currentTime: _currentTime,
  slaMs,
  color,
  height = 200,
}: ResponseTimeChartProps): React.ReactElement {
  const lineColor = color === 'reactive' ? '#d97706' : '#0d9488'
  const bandOpacity = 0.5

  // Format data for Recharts: include all three percentiles
  const chartData = useMemo(() => {
    return data.map((row) => ({
      time: row.t,
      p50: row.responseTimePercentiles.p50,
      p95: row.responseTimePercentiles.p95,
      p99: row.responseTimePercentiles.p99,
      isSlow: row.violation,
    }))
  }, [data])

  // Build violation regions: consecutive slow times
  const violationRegions = useMemo(() => {
    const regions: Array<{ start: number; end: number }> = []
    let inViolation = false
    let startTime = 0

    for (const row of data) {
      if (row.violation && !inViolation) {
        inViolation = true
        startTime = row.t
      } else if (!row.violation && inViolation) {
        inViolation = false
        regions.push({ start: startTime, end: row.t - 1 })
      }
    }

    // Handle case where violation extends to end
    if (inViolation) {
      regions.push({ start: startTime, end: data[data.length - 1].t })
    }

    return regions
  }, [data])

  return (
    <div
      className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 relative"
      style={{ height: height + 40 }}
    >
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
        Response Time (p95 with p50–p99 band) (ms)
      </p>

      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={chartData}
          margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`bandGradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={lineColor} stopOpacity={bandOpacity} />
              <stop offset="95%" stopColor={lineColor} stopOpacity={0.05} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val}s`}
            stroke="currentColor"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val.toFixed(0)}`}
            stroke="currentColor"
            label={{ value: 'ms', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
            formatter={(value: number, name: string) => {
              const labels: Record<string, string> = {
                p50: 'p50 (median)',
                p95: 'p95 (95th %ile)',
                p99: 'p99 (99th %ile)',
              }
              return [value.toFixed(0), labels[name] || name]
            }}
            labelFormatter={(label) => `${label}s`}
          />

          {/* SLA threshold line (red dashed) */}
          <ReferenceLine
            y={slaMs}
            stroke="#ef4444"
            strokeDasharray="5 5"
            label={{
              value: 'SLA Limit (p95)',
              position: 'right',
              fill: '#ef4444',
              fontSize: 11,
            }}
          />

          {/* p50-p99 band (area) */}
          <Area
            type="monotone"
            dataKey="p50"
            stackId="1"
            stroke="none"
            fill={`url(#bandGradient-${color})`}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="p99"
            stackId="1"
            stroke="none"
            fill={`url(#bandGradient-${color})`}
            isAnimationActive={false}
          />

          {/* p95 line (main metric) */}
          <Line
            type="monotone"
            dataKey="p95"
            stroke={lineColor}
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Violation regions summary */}
      {violationRegions.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="w-3 h-3 bg-violation-500 dark:bg-violation-500" />
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {violationRegions.length} period(s) of p95 {'>'} SLA ({data.filter((r) => r.violation).length}s total)
          </span>
        </div>
      )}
    </div>
  )
})
