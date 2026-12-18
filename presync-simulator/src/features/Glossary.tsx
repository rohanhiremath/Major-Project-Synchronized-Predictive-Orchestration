/**
 * Glossary section with common terms
 */

import React, { Suspense, lazy } from 'react'

// Lazy-load GlossaryPanel to reduce initial bundle
const GlossaryPanel = lazy(() => import('../components/GlossaryPanel').then(m => ({ default: m.GlossaryPanel })))

export function Glossary(): React.ReactElement {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-4">Glossary</h2>
      <p className="text-lg text-gray-700 dark:text-gray-300 mb-12">
        Common terms used in auto-scaling and predictive forecasting.
      </p>

      <Suspense fallback={<div className="animate-pulse space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded" />
        ))}
      </div>}>
        <GlossaryPanel />
      </Suspense>
    </div>
  )
}
