/**
 * SimulationContext: Manages engine integration and simulation state.
 * Provides reactive and predictive simulation results via context.
 * Supports config overrides and instant re-simulation on parameter changes.
 */

import React, { createContext, useContext, useState, useCallback } from 'react'
import {
  runSimulation,
  ReactiveHPA,
  PredictiveHPA,
  computeClusterMetrics,
  compareMetrics,
  generateSummary,
  defaultConfig,
  type SimResult,
  type SimConfig,
  type ClusterMetrics,
  type ComparisonMetrics,
} from '../engine'
import type { ScenarioId } from '../engine'

interface SimulationContextType {
  // Current state
  isRunning: boolean
  scenarioId: ScenarioId | null
  reactiveResult: SimResult | null
  predictiveResult: SimResult | null
  reactiveMetrics: ClusterMetrics | null
  predictiveMetrics: ClusterMetrics | null
  comparisonMetrics: ComparisonMetrics | null
  summaryText: string | null
  config: SimConfig
  importedTrafficData: number[] | null // For 'imported' scenario

  // Actions
  runScenario: (scenarioId: ScenarioId, seed: number) => Promise<void>
  updateConfig: (overrides: Partial<SimConfig>) => Promise<void>
  resetConfig: () => Promise<void>
  reset: () => void
  setImportedTrafficData: (data: number[] | null) => void
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined)

export function SimulationProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [isRunning, setIsRunning] = useState(false)
  const [scenarioId, setScenarioId] = useState<ScenarioId | null>(null)
  const [reactiveResult, setReactiveResult] = useState<SimResult | null>(null)
  const [predictiveResult, setPredictiveResult] = useState<SimResult | null>(null)
  const [reactiveMetrics, setReactiveMetrics] = useState<ClusterMetrics | null>(null)
  const [predictiveMetrics, setPredictiveMetrics] = useState<ClusterMetrics | null>(null)
  const [comparisonMetrics, setComparisonMetrics] = useState<ComparisonMetrics | null>(null)
  const [summaryText, setSummaryText] = useState<string | null>(null)
  const [config, setConfig] = useState<SimConfig>(defaultConfig())
  const [lastSeed, setLastSeed] = useState(0)
  const [lastScenario, setLastScenario] = useState<ScenarioId | null>(null)
  const [importedTrafficData, setImportedTrafficDataState] = useState<number[] | null>(null)

  const runSimulations = useCallback(
    async (scenario: ScenarioId, seed: number, cfg: SimConfig) => {
      setIsRunning(true)

      try {
        // Run reactive HPA
        const reactiveRes = runSimulation(scenario, new ReactiveHPA(), cfg, seed, importedTrafficData)
        setReactiveResult(reactiveRes)

        // Run predictive HPA
        const predictiveRes = runSimulation(scenario, new PredictiveHPA(), cfg, seed, importedTrafficData)
        setPredictiveResult(predictiveRes)

        // Compute metrics for both
        const reactiveMetrics_ = computeClusterMetrics(reactiveRes.timeline, cfg)
        const predictiveMetrics_ = computeClusterMetrics(predictiveRes.timeline, cfg)
        setReactiveMetrics(reactiveMetrics_)
        setPredictiveMetrics(predictiveMetrics_)

        // Compare metrics
        const comparison = compareMetrics(reactiveMetrics_, predictiveMetrics_)
        setComparisonMetrics(comparison)

        // Generate summary
        const summary = generateSummary(reactiveMetrics_, predictiveMetrics_, comparison)
        setSummaryText(summary)
      } finally {
        setIsRunning(false)
      }
    },
    [importedTrafficData],
  )

  const runScenario = useCallback(async (scenario: ScenarioId, seed: number) => {
    setScenarioId(scenario)
    setLastScenario(scenario)
    setLastSeed(seed)
    const cfg = defaultConfig()
    setConfig(cfg)
    await runSimulations(scenario, seed, cfg)
  }, [runSimulations])

  const updateConfig = useCallback(
    async (overrides: Partial<SimConfig>) => {
      const newConfig = { ...config, ...overrides }
      setConfig(newConfig)

      // Re-run with same scenario and seed but new config
      if (lastScenario && lastSeed > 0) {
        await runSimulations(lastScenario, lastSeed, newConfig)
      }
    },
    [config, lastScenario, lastSeed, runSimulations],
  )

  const resetConfig = useCallback(async () => {
    const defaultCfg = defaultConfig()
    setConfig(defaultCfg)

    // Re-run with defaults
    if (lastScenario && lastSeed > 0) {
      await runSimulations(lastScenario, lastSeed, defaultCfg)
    }
  }, [lastScenario, lastSeed, runSimulations])

  const reset = useCallback(() => {
    setScenarioId(null)
    setReactiveResult(null)
    setPredictiveResult(null)
    setReactiveMetrics(null)
    setPredictiveMetrics(null)
    setComparisonMetrics(null)
    setSummaryText(null)
    setConfig(defaultConfig())
    setLastSeed(0)
    setLastScenario(null)
  }, [])

  const value: SimulationContextType = {
    isRunning,
    scenarioId,
    reactiveResult,
    predictiveResult,
    reactiveMetrics,
    predictiveMetrics,
    comparisonMetrics,
    summaryText,
    config,
    importedTrafficData,
    runScenario,
    updateConfig,
    resetConfig,
    reset,
    setImportedTrafficData: setImportedTrafficDataState,
  }

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  )
}

export function useSimulation(): SimulationContextType {
  const ctx = useContext(SimulationContext)
  if (!ctx) {
    throw new Error('useSimulation must be used within SimulationProvider')
  }
  return ctx
}
