/**
 * PodGrid: Displays pods as animated squares.
 * Starting pods pulse in gray, serving pods are solid.
 * Memoized for performance. Respects prefers-reduced-motion.
 */

import React, { useMemo } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

interface PodGridProps {
  ready: number // Number of serving pods
  starting: number // Number of starting pods
  maxPods?: number // Max to display (default 20)
  color: 'reactive' | 'predictive' // Color scheme
}

export const PodGrid = React.memo(function PodGrid({
  ready,
  starting,
  maxPods = 20,
  color,
}: PodGridProps): React.ReactElement {
  const prefersReducedMotion = usePrefersReducedMotion()
  const bgColorReady = color === 'reactive' ? 'bg-reactive-600' : 'bg-predictive-600'
  const bgColorStarting = color === 'reactive' ? 'bg-reactive-300' : 'bg-predictive-300'

  // Create visual array: show up to maxPods
  const totalVisible = Math.min(ready + starting, maxPods)
  const pods = useMemo(() => {
    return Array.from({ length: totalVisible }, (_, i) => ({
      id: i,
      isReady: i < ready,
      isStarting: i >= ready && i < ready + starting,
    }))
  }, [ready, starting, totalVisible])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Server instances
        </p>
        <span className="text-xs text-gray-600 dark:text-gray-400">
          <span className="sr-only">Total: </span>
          {ready} ready {starting > 0 ? `+ ${starting} starting` : ''}
        </span>
      </div>

      {/* Pod grid with ARIA label */}
      <div 
        className="grid grid-cols-10 gap-1"
        role="region"
        aria-label={`Pod grid showing ${ready} ready and ${starting} starting server instances`}
      >
        {pods.map((pod) => (
          <div
            key={pod.id}
            className={`aspect-square rounded-sm ${
              prefersReducedMotion ? '' : 'transition-all'
            } ${
              pod.isReady
                ? `${bgColorReady}`
                : pod.isStarting
                  ? `${bgColorStarting} ${!prefersReducedMotion && 'animate-pulse'}`
                  : 'bg-gray-300 dark:bg-gray-600'
            }`}
            role="img"
            aria-label={
              pod.isReady ? 'Serving requests' : pod.isStarting ? 'Starting up' : 'Idle'
            }
          />
        ))}
      </div>

      {/* Total count */}
      {totalVisible < ready + starting && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          + {ready + starting - totalVisible} more instances not shown
        </p>
      )}
    </div>
  )
})
