/**
 * Simulation stage: Interactive visualization with synchronized playback.
 * Shows Reactive and Predictive panels side-by-side with real-time metrics.
 * Includes event narration, playback controls with markers, and advanced settings.
 */

import React, { useEffect } from 'react'
import { DisclaimerBanner } from '../components/DisclaimerBanner'
import { SimulationPanel } from '../components/SimulationPanel'
import { SharedMetricsCounter } from '../components/SharedMetricsCounter'
import { PlaybackBarWithMarkers } from '../components/PlaybackBarWithMarkers'
import { CaptionStrip } from '../components/CaptionStrip'
import { AdvancedSettings } from '../components/AdvancedSettings'
import { PodStateLegend } from '../components/PodStateLegend'
import { useSimulation } from '../context/SimulationContext'
import { usePlayback } from '../hooks/usePlayback'

interface SimulationStageProps {
  scenario: string
  onComplete: () => void
}

const SLA_MS = 200 // SLA threshold in milliseconds

export function SimulationStage({ scenario, onComplete }: SimulationStageProps): React.ReactElement {
  const { isRunning, runScenario, reactiveResult, predictiveResult, config, updateConfig, resetConfig } =
    useSimulation()

  // Run simulation on mount or scenario change
  useEffect(() => {
    const seed = Math.floor(Math.random() * 1000000)
    runScenario(scenario as any, seed)
  }, [scenario, runScenario])

  // Playback hook - must be before the auto-complete effect so currentTime is available
  const timelineLength = reactiveResult?.timeline.length || 1
  const { currentTime, isPlaying, speed, togglePlayPause, restart, seek, setSpeedMultiplier } =
    usePlayback({
      timelineLength,
    })

  // Auto-complete when both results are ready AND playback reaches the end
  // Don't auto-complete immediately - wait for user to watch or manually skip
  useEffect(() => {
    // Only auto-complete if playback has reached the end
    if (reactiveResult && predictiveResult && !isRunning && currentTime >= timelineLength - 1) {
      // Simulate a brief delay for visual feedback
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [reactiveResult, predictiveResult, isRunning, currentTime, timelineLength, onComplete])

  if (isRunning) {
    return (
      <section className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <DisclaimerBanner />
        <div className="max-w-6xl mx-auto px-6 md:px-12 mt-12">
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="w-8 h-8 rounded-full border-4 border-predictive-200 border-t-predictive-600 animate-spin" />
            <p className="text-lg text-gray-700 dark:text-gray-300">Running simulation...</p>
          </div>
        </div>
      </section>
    )
  }

  if (!reactiveResult || !predictiveResult) {
    return (
      <section className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <DisclaimerBanner />
        <div className="max-w-6xl mx-auto px-6 md:px-12 mt-12">
          <p className="text-gray-600 dark:text-gray-400">Loading simulation...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-gray-50 dark:bg-gray-900 py-12">
      <DisclaimerBanner />

      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        {/* Title */}
        <div>
          <h2 className="text-3xl md:text-4xl font-bold mb-2">Live Simulation</h2>
          <p className="text-gray-600 dark:text-gray-400">Scenario: {scenario}</p>
        </div>

        {/* Advanced Settings (collapsed by default) */}
        <AdvancedSettings
          config={config}
          onConfigChange={updateConfig}
          onReset={resetConfig}
        />

        {/* Playback Controls with Markers */}
        <PlaybackBarWithMarkers
          timeline={reactiveResult.timeline}
          isPlaying={isPlaying}
          currentTime={currentTime}
          timelineLength={timelineLength}
          speed={speed}
          onPlayPause={togglePlayPause}
          onRestart={restart}
          onSeek={seek}
          onSpeedChange={setSpeedMultiplier}
        />

        {/* Event Narration */}
        {currentTime < timelineLength && (
          <>
            <CaptionStrip
              timeline={reactiveResult.timeline}
              currentTime={currentTime}
            />
          </>
        )}

        {/* Simulation Panels - side by side on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reactive Panel */}
          <SimulationPanel
            title="Reactive Auto-Scaler"
            color="reactive"
            timeline={reactiveResult.timeline}
            currentTime={currentTime}
            slaMs={SLA_MS}
          />

          {/* Predictive Panel */}
          <SimulationPanel
            title="PreSync (Predictive)"
            color="predictive"
            timeline={predictiveResult.timeline}
            currentTime={currentTime}
            slaMs={SLA_MS}
          />
        </div>

        {/* Pod State Legend */}
        <PodStateLegend />

        {/* Shared Metrics Counter */}
        <SharedMetricsCounter
          reactiveTimeline={reactiveResult.timeline}
          predictiveTimeline={predictiveResult.timeline}
          currentTime={currentTime}
          slaMs={SLA_MS}
        />
      </div>
    </section>
  )
}
