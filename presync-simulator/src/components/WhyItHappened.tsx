/**
 * WhyItHappened: Expandable section explaining the 3-step process behind the results.
 * Visual timeline showing: spike detected → autoscaler responds → user impact.
 */

import React, { useState } from 'react'
import { WHY_IT_HAPPENED } from '../content'

export function WhyItHappened(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <details
      open={isOpen}
      onToggle={(e) => setIsOpen((e.target as HTMLDetailsElement).open)}
      className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
    >
      {/* Summary (header) */}
      <summary className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-950 dark:text-gray-50">
          {WHY_IT_HAPPENED.title}
        </h3>
        <svg
          className="w-5 h-5 text-gray-500 group-open:rotate-180 transition-transform"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </summary>

      {/* Details content */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-6 space-y-6">
        {/* Timeline visualization */}
        <div className="space-y-4">
          {WHY_IT_HAPPENED.steps.map((step, idx) => (
            <div key={idx} className="flex gap-4">
              {/* Timeline dot and line */}
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-predictive-100 to-predictive-50 dark:from-predictive-900 dark:to-predictive-800 border-2 border-predictive-600 flex items-center justify-center text-xl">
                  {step.icon}
                </div>
                {idx < WHY_IT_HAPPENED.steps.length - 1 && (
                  <div className="w-1 h-12 bg-gray-300 dark:bg-gray-600 my-1" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pt-1 pb-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-50 mb-2">
                  {step.step}
                </h4>

                {/* Reactive vs Predictive description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-reactive-50 dark:bg-reactive-900/20 border border-reactive-200 dark:border-reactive-800 rounded-lg p-3">
                    <p className="text-xs font-semibold text-reactive-900 dark:text-reactive-100 mb-1">
                      Reactive
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {step.description_reactive || step.description}
                    </p>
                  </div>

                  <div className="bg-predictive-50 dark:bg-predictive-900/20 border border-predictive-200 dark:border-predictive-800 rounded-lg p-3">
                    <p className="text-xs font-semibold text-predictive-900 dark:text-predictive-100 mb-1">
                      PreSync
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {step.description_predictive || step.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary statement */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            <span className="font-semibold">In summary:</span> PreSync saw the spike pattern coming and
            pre-scaled before traffic hit. Reactive didn't see it until after, so users experienced slowness while
            new instances were starting up.
          </p>
        </div>
      </div>
    </details>
  )
}
