/**
 * PlaybackControls: Play/pause, restart, speed control, and timeline scrubber.
 * Integrates with usePlayback hook for synchronized playback across panels.
 */

import React, { useCallback } from 'react'

interface PlaybackControlsProps {
  isPlaying: boolean
  currentTime: number
  timelineLength: number
  speed: number // 1, 2, 4
  onPlayPause: () => void
  onRestart: () => void
  onSeek: (time: number) => void
  onSpeedChange: (speed: number) => void
}

export function PlaybackControls({
  isPlaying,
  currentTime,
  timelineLength,
  speed,
  onPlayPause,
  onRestart,
  onSeek,
  onSpeedChange,
}: PlaybackControlsProps): React.ReactElement {
  const progress = timelineLength > 0 ? (currentTime / timelineLength) * 100 : 0

  const handleScrubberChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newTime = parseFloat(e.target.value)
      onSeek(newTime)
    },
    [onSeek],
  )

  const speedOptions = [
    { value: 1, label: '1x' },
    { value: 2, label: '2x' },
    { value: 4, label: '4x' },
  ]

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6" role="region" aria-label="Playback controls">
      {/* Time display and controls row */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        {/* Play/Pause and Restart */}
        <div className="flex items-center gap-3">
          <button
            onClick={onPlayPause}
            className="p-2 rounded-lg bg-predictive-600 hover:bg-predictive-700 text-white transition-colors focus-visible:ring-2 focus-visible:ring-predictive-500 min-h-[2.75rem] min-w-[2.75rem] flex items-center justify-center"
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5.75 1.75a.75.75 0 00-.75.75v15.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V2.5a.75.75 0 00-.75-.75h-1.5zm8 0a.75.75 0 00-.75.75v15.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V2.5a.75.75 0 00-.75-.75h-1.5z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            )}
          </button>

          <button
            onClick={onRestart}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-950 dark:text-gray-50 transition-colors focus-visible:ring-2 focus-visible:ring-gray-400 min-h-[2.75rem] min-w-[2.75rem] flex items-center justify-center"
            title="Restart"
            aria-label="Restart simulation from beginning"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>

        {/* Time display */}
        <div className="flex items-center gap-2 text-sm font-mono" aria-live="polite" aria-atomic="true">
          <span className="text-gray-700 dark:text-gray-300">
            {Math.floor(currentTime)} / {timelineLength - 1}s
          </span>
          <span className="text-gray-500 dark:text-gray-400">
            ({(progress || 0).toFixed(0)}%)
          </span>
        </div>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-600 dark:text-gray-400 font-semibold" id="speed-label">
            Speed:
          </label>
          <div className="flex gap-1" role="group" aria-labelledby="speed-label">
            {speedOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onSpeedChange(opt.value)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 min-h-[2.75rem] min-w-[2.75rem] flex items-center justify-center ${
                  speed === opt.value
                    ? 'bg-predictive-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-950 dark:text-gray-50 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
                aria-pressed={speed === opt.value}
                aria-label={`Playback speed ${opt.label}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline scrubber */}
      <div className="space-y-2">
        <input
          type="range"
          min="0"
          max={Math.max(0, timelineLength - 1)}
          value={currentTime}
          onChange={handleScrubberChange}
          className="w-full h-2 bg-gray-300 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-predictive-600 focus-visible:ring-2 focus-visible:ring-predictive-500"
          title="Scrub timeline"
          aria-label={`Timeline: ${Math.floor(currentTime)} of ${timelineLength - 1} seconds`}
        />
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>0s</span>
          <span>{Math.floor(timelineLength / 2)}s</span>
          <span>{timelineLength - 1}s</span>
        </div>
      </div>
    </div>
  )
}
