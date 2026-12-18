/**
 * TrafficChart: Area chart showing traffic vs capacity over time.
 * Uses Recharts for rendering. Memoized for performance.
 * Shows traffic as a line and capacity as a filled area.
 */

import React, { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { TimelineRow } from '../engine'

interface TrafficChartProps {
  data: TimelineRow[]
  currentTime: number
  color: 'reactive' | 'predictive'
  height?: number
}

export const TrafficChart = React.memo(function TrafficChart({
  data,
  currentTime: _currentTime,
  color,
  height = 250,
}: TrafficChartProps): React.ReactElement {
  const lineColor = color === 'reactive' ? '#d97706' : '#0d9488' // reactive-600 or predictive-600
  const areaColor = color === 'reactive' ? '#fef3c7' : '#ccfbf1' // reactive-100 or predictive-100 (light background)

  // Format data for Recharts
  const chartData = useMemo(() => {
    return data.map((row) => ({
      time: row.t,
      traffic: row.traffic,
      capacity: row.capacity,
    }))
  }, [data])

  // Dark mode colors
  const textColor = 'currentColor'
  const gridColor = '#e5e7eb' // gray-200

  return (
    <div
      className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
      style={{ height: height + 40 }}
    >
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
        Traffic vs Capacity
      </p>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={chartData}
          margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`fillGradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={lineColor} stopOpacity={0.8} />
              <stop offset="95%" stopColor={lineColor} stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} className="dark:stroke-gray-700" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val}s`}
            stroke={textColor}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickFormatter={(val) => `${val.toFixed(0)}`}
            stroke={textColor}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
            }}
            formatter={(value: number) => [value.toFixed(2), '']}
            labelFormatter={(label) => `${label}s`}
          />
          {/* Capacity (background) */}
          <Area
            type="monotone"
            dataKey="capacity"
            stroke="none"
            fill={areaColor}
            fillOpacity={0.6}
            isAnimationActive={false}
          />
          {/* Traffic (line) */}
          <Area
            type="monotone"
            dataKey="traffic"
            stroke={lineColor}
            strokeWidth={3}
            fill={`url(#fillGradient-${color})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
})
