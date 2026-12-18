/**
 * AdvancedSettings: Collapsible disclosure for simulation configuration.
 * Sliders for: startup delay, sync period, stabilization window, forecast lead, forecast reliability.
 * Changes trigger instant re-simulation.
 */

import React, { useState, useCallback } from 'react'
import type { SimConfig } from '../engine'
import { checkForecastLeadSufficiency } from '../engine/startup-analysis'

interface AdvancedSettingsProps {
  config: SimConfig
  onConfigChange: (config: Partial<SimConfig>) => void
  onReset: () => void
}

interface SliderControl {
  key: keyof SimConfig
  label: string
  tooltip: string
  min: number
  max: number
  step: number
  unit: string
  formatValue: (val: number) => string
}

const controls: SliderControl[] = [
  {
    key: 'startupSchedulingDelay',
    label: 'Startup: Scheduling',
    tooltip: 'Time for the scheduler to place a pod.',
    min: 1,
    max: 10,
    step: 0.5,
    unit: 's',
    formatValue: (val) => `${val.toFixed(1)}s`,
  },
  {
    key: 'startupImagePullDelay',
    label: 'Startup: Image Pull',
    tooltip: 'Time to pull the container image from registry.',
    min: 5,
    max: 30,
    step: 1,
    unit: 's',
    formatValue: (val) => `${val.toFixed(1)}s`,
  },
  {
    key: 'startupReadinessDelay',
    label: 'Startup: Readiness',
    tooltip: 'Time for the pod to boot and pass health checks.',
    min: 5,
    max: 30,
    step: 1,
    unit: 's',
    formatValue: (val) => `${val.toFixed(1)}s`,
  },
  {
    key: 'syncPeriod',
    label: 'Sync Period',
    tooltip: 'How often the auto-scaler evaluates and makes scaling decisions.',
    min: 5,
    max: 60,
    step: 5,
    unit: 's',
    formatValue: (val) => `${val}s`,
  },
  {
    key: 'scaleDownWindow',
    label: 'Scale-Down Stabilization',
    tooltip: 'Time to wait after a spike before removing excess capacity.',
    min: 60,
    max: 600,
    step: 30,
    unit: 's',
    formatValue: (val) => `${val}s`,
  },
  {
    key: 'forecastLead',
    label: 'Forecast Lead Time',
    tooltip: 'How far ahead the predictor looks to detect upcoming spikes.',
    min: 30,
    max: 180,
    step: 10,
    unit: 's',
    formatValue: (val) => `${val}s`,
  },
]

export function AdvancedSettings({
  config,
  onConfigChange,
  onReset,
}: AdvancedSettingsProps): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false)
  const [tooltipKey, setTooltipKey] = useState<string | null>(null)

  const handleChange = useCallback(
    (key: keyof SimConfig, value: number) => {
      onConfigChange({ [key]: value })
    },
    [onConfigChange],
  )

  const calculatePercentage = (value: number, min: number, max: number): number => {
    return ((value - min) / (max - min)) * 100
  }

  return (
    <details
      open={isOpen}
      onToggle={(e) => setIsOpen((e.target as HTMLDetailsElement).open)}
      className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      {/* Summary (header) */}
      <summary className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-predictive-500 rounded" aria-label="Toggle advanced settings panel">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-gray-500 group-open:rotate-90 transition-transform"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <h3 className="font-semibold text-gray-950 dark:text-gray-50">Advanced Settings</h3>
        </div>
        <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded">
          {controls.length} parameters
        </span>
      </summary>

      {/* Details content */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-6 space-y-6" role="region" aria-label="Configuration parameters">
        {controls.map((control) => {
          const currentValue = config[control.key] as number
          const isOpen_ = tooltipKey === control.key
          const sliderId = `slider-${control.key}`
          const tooltipId = `tooltip-${control.key}`

          return (
            <div key={control.key}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start gap-2">
                  <label htmlFor={sliderId} className="text-sm font-semibold text-gray-900 dark:text-gray-50">
                    {control.label}
                  </label>
                  <div className="relative group/tooltip">
                    <button
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-predictive-500 rounded p-1 min-h-[2.75rem] min-w-[2.75rem] flex items-center justify-center"
                      onMouseEnter={() => setTooltipKey(control.key)}
                      onMouseLeave={() => setTooltipKey(null)}
                      onClick={() => setTooltipKey(isOpen_ ? null : control.key)}
                      aria-label={`Information about ${control.label}`}
                      aria-expanded={isOpen_}
                      aria-controls={tooltipId}
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    {isOpen_ && (
                      <div className="absolute left-0 top-6 z-50 w-48 p-3 bg-gray-950 dark:bg-gray-50 text-white dark:text-gray-950 text-xs rounded shadow-lg border border-gray-700 dark:border-gray-300" id={tooltipId} role="tooltip">
                        {control.tooltip}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-sm font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-700 dark:text-gray-300" aria-live="polite">
                  {control.formatValue(currentValue)}
                </span>
              </div>

              <input
                id={sliderId}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={currentValue}
                onChange={(e) => handleChange(control.key, parseFloat(e.target.value))}
                style={{
                  '--slider-percentage': `${calculatePercentage(currentValue, control.min, control.max)}%`,
                } as React.CSSProperties}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-predictive-600 focus-visible:ring-2 focus-visible:ring-predictive-500 min-h-[2.75rem]"
                aria-label={`${control.label}: ${control.min} to ${control.max}`}
                aria-valuenow={currentValue}
                aria-valuemin={control.min}
                aria-valuemax={control.max}
              />

              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>{control.min}{control.unit}</span>
                <span>{control.max}{control.unit}</span>
              </div>
            </div>
          )
        })}

        {/* Forecast lead warning */}
        {(() => {
          const sufficiency = checkForecastLeadSufficiency(config)
          if (sufficiency.isInsufficient) {
            return (
              <div className="p-3 bg-violation-100 dark:bg-violation-100/10 border border-violation-500 rounded-lg" role="alert">
                <div className="flex gap-2">
                  <span className="text-violation-700 dark:text-violation-100 font-bold">Warning</span>
                  <div className="text-sm text-violation-700 dark:text-violation-100">
                    <p className="font-semibold">Forecast lead may be insufficient</p>
                    <p className="text-xs mt-1">
                      Current: {config.forecastLead}s | Recommended:{' '}
                      {sufficiency.recommendedLead.toFixed(1)}s (95th percentile)
                    </p>
                  </div>
                </div>
              </div>
            )
          }
          return null
        })()}

        {/* Reset button */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
            <input
              type="checkbox"
              id="startup-variability"
              checked={config.startupVariabilityEnabled}
              onChange={(e) => onConfigChange({ startupVariabilityEnabled: e.target.checked })}
              className="w-4 h-4 cursor-pointer accent-predictive-600"
              aria-label="Enable realistic startup variability"
            />
            <label htmlFor="startup-variability" className="text-sm font-semibold text-gray-900 dark:text-gray-50 cursor-pointer flex-1">
              Realistic Variability
            </label>
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {config.startupVariabilityEnabled ? 'Enabled' : 'Off'}
            </span>
          </div>

          <button
            onClick={onReset}
            className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-950 dark:text-gray-50 rounded-lg font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 min-h-[2.75rem]"
            aria-label="Reset all parameters to default values"
          >
            Reset to Defaults
          </button>
        </div>
      </div>
    </details>
  )
}
