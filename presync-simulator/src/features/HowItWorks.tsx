/**
 * How it works section: explainer on PSI, forecast, autoscaler
 */

import React, { Suspense, lazy } from 'react'
import { HOW_IT_WORKS, LIMITATIONS_NOTE } from '../content'

// Lazy-load GlossaryPanel to reduce initial bundle
const GlossaryPanel = lazy(() => import('../components/GlossaryPanel').then(m => ({ default: m.GlossaryPanel })))

export function HowItWorks(): React.ReactElement {
  return (
    <div className="space-y-16">
      {/* Introduction */}
      <div>
        <h2 className="text-3xl font-bold mb-6">How it works</h2>
        <p className="text-lg text-gray-700 dark:text-gray-300 mb-8">
          {HOW_IT_WORKS.intro}
        </p>

        {/* Restaurant analogy steps */}
        <div className="space-y-12">
          {HOW_IT_WORKS.steps.map((stepData, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left: Title + Description */}
              <div>
                <h3 className="text-xl font-bold mb-4">{stepData.title}</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  {stepData.description}
                </p>
              </div>

              {/* Right: Restaurant example */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-lg p-6 border border-amber-200 dark:border-amber-800">
                <p className="text-sm text-amber-900 dark:text-amber-100 leading-relaxed">
                  <span className="font-semibold">Restaurant analogy:</span> {stepData.example}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-side comparison */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-8">
        <h3 className="text-xl font-bold mb-8 text-center">
          {HOW_IT_WORKS.comparison.title}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Reactive */}
          <div>
            <h4 className="font-semibold text-reactive-900 dark:text-reactive-100 mb-4">
              {HOW_IT_WORKS.comparison.reactive.title}
            </h4>
            <ul className="space-y-2">
              {HOW_IT_WORKS.comparison.reactive.points.map((point, idx) => (
                <li key={idx} className="flex gap-2 text-gray-700 dark:text-gray-300">
                  <span>•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Predictive */}
          <div>
            <h4 className="font-semibold text-predictive-900 dark:text-predictive-100 mb-4">
              {HOW_IT_WORKS.comparison.predictive.title}
            </h4>
            <ul className="space-y-2">
              {HOW_IT_WORKS.comparison.predictive.points.map((point, idx) => (
                <li key={idx} className="flex gap-2 text-gray-700 dark:text-gray-300">
                  <span>+</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Limitations note */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-6">
        <p className="text-sm text-amber-900 dark:text-amber-100 font-medium">
          {LIMITATIONS_NOTE}
        </p>
      </div>

      {/* Glossary inline */}
      <div>
        <h3 className="text-xl font-bold mb-6">Key terms</h3>
        <Suspense fallback={<div className="animate-pulse space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded" />
          ))}
        </div>}>
          <GlossaryPanel />
        </Suspense>
      </div>
    </div>
  )
}
