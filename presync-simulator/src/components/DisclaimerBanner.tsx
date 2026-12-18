/**
 * Mandatory disclaimer banner (REQ-04 & REQ-06)
 * Must be visible at default zoom level, not hidden below fold
 */

import React from 'react'

export function DisclaimerBanner(): React.ReactElement {
  return (
    <div className="bg-amber-50 dark:bg-amber-900/30 border-l-4 border-amber-500 dark:border-amber-400 p-4">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
          Simulated model for illustration. Not measured production data.
        </p>
      </div>
    </div>
  )
}
