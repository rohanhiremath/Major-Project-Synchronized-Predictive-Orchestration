/**
 * CaptionStrip: Displays narrated events as the timeline plays.
 * Updates in real-time with plain-English descriptions of what's happening.
 */

import React, { useMemo } from 'react'
import { detectEvents, getEventAtTime } from '../utils/eventNarrator'
import type { TimelineRow } from '../engine'

interface CaptionStripProps {
  timeline: TimelineRow[]
  currentTime: number
}

const eventTypeIcons: Record<string, string> = {
  spike:     '>',
  spike_end: '—',
  scale_up:  '+',
  pods_ready:'*',
  violation: '!',
  recovery:  'OK',
}

export const CaptionStrip = React.memo(function CaptionStrip({
  timeline,
  currentTime,
}: CaptionStripProps): React.ReactElement {
  // Detect events once
  const events = useMemo(() => detectEvents(timeline), [timeline])

  // Get current event
  const currentEvent = useMemo(() => getEventAtTime(events, currentTime), [events, currentTime])

  if (!currentEvent) {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">Waiting for events...</p>
      </div>
    )
  }

  const icon = eventTypeIcons[currentEvent.type] || '•'
  const bgColor =
    currentEvent.type === 'violation'
      ? 'bg-violation-50 dark:bg-violation-900/20 border-violation-200 dark:border-violation-800'
      : currentEvent.type === 'recovery'
        ? 'bg-predictive-50 dark:bg-predictive-900/20 border-predictive-200 dark:border-predictive-800'
        : currentEvent.type === 'spike'
          ? 'bg-reactive-50 dark:bg-reactive-900/20 border-reactive-200 dark:border-reactive-800'
          : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'

  return (
    <div 
      className={`border rounded-lg p-4 ${bgColor} transition-all`}
      role="region"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Event narration"
    >
      <div className="flex items-start gap-3">
        <span className="text-sm font-mono font-bold" aria-hidden="true">{icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">
            {currentEvent.caption}
          </p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            at {currentEvent.time}s
          </p>
        </div>
      </div>
    </div>
  )
})
