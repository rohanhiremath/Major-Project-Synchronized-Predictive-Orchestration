/**
 * GlossaryPanel: Display glossary terms with expandable definitions.
 * Used both on results page and on the main How it Works section.
 */

import React, { useState } from 'react'
import { GLOSSARY } from '../content'

export function GlossaryPanel(): React.ReactElement {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  const terms = Object.values(GLOSSARY)

  return (
    <div className="space-y-3">
      {terms.map((item, index) => (
        <details
          key={index}
          open={expandedIndex === index}
          onToggle={() => setExpandedIndex(expandedIndex === index ? null : index)}
          className="group bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
        >
          <summary className="p-4 cursor-pointer font-semibold text-gray-950 dark:text-gray-50 hover:text-gray-700 dark:hover:text-gray-300 flex items-center justify-between">
            <span>{item.term}</span>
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
          <div className="px-4 pb-4 text-gray-700 dark:text-gray-300 border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
            {item.definition}
          </div>
        </details>
      ))}
    </div>
  )
}
