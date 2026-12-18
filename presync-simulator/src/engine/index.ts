/**
 * Main simulation orchestrator.
 * Runs the full timeline given a scenario, seed, and policy.
 */

import { SimConfig, ScenarioId, HPAPolicy, SimResult, TimelineRow } from './types'
import { generateTraffic } from './workload'
import { PredictiveHPA } from './predictive'
import {
  initialClusterState,
  updateClusterState,
  scaleUp,
  scaleDown,
  promoteReadyPods,
} from './cluster'

/**
 * Run the simulation end-to-end.
 * Returns a full timeline and computed metrics.
 */
export function runSimulation(
  scenario: ScenarioId,
  policy: HPAPolicy,
  config: SimConfig,
  seed: number,
  importedData?: number[] | null,
): SimResult {
  const T = config.durationSec
  const timeline: TimelineRow[] = []

  // If policy is PredictiveHPA, set the seed for deterministic event detection
  if (policy instanceof PredictiveHPA) {
    policy.setSeed(seed)
  }

  // Generate traffic array upfront
  const traffic = generateTraffic(scenario, config, seed, importedData || undefined)

  // Initialize cluster state
  let state = initialClusterState(config)

  // Main loop: one tick per second
  for (let t = 0; t < T; t++) {
    state.t = t

    // 0. Read λ_t
    const trafficThisTick = traffic[t]

    // 0. Promote starting pods with readyAt <= t into ready pods
    promoteReadyPods(state, t)

    // 0. Compute capacity, serve requests, update backlog/drops/response time
    const { served, dropped, responseTime, responseTimePercentiles, violation, slowRequests } =
      updateClusterState(state, t, trafficThisTick, config)

    // 0. Record the timeline row
    const row: TimelineRow = {
      t,
      traffic: trafficThisTick,
      ready: state.ready,
      starting: state.starting,
      total: state.total,
      capacity: state.capacity,
      utilization: state.capacity > 0 ? trafficThisTick / state.capacity : 0,
      served,
      backlog: state.backlog,
      dropped,
      responseTime, // Backward compatibility: use p95
      responseTimePercentiles,
      violation,
      slowRequests,
      desired: state.total,
      policyLabel: 'none',
    }

    // 0. If t mod P == 0, run the policy to get desired, then apply it
    if (t % config.syncPeriod === 0) {
      const decision = policy.decide(t, state, traffic, timeline, config)
      row.desired = decision.desired
      row.policyLabel = decision.label

      // Apply the policy: scale up or down
      if (decision.desired > state.total) {
        scaleUp(state, decision.desired - state.total, t, config)
      } else if (decision.desired < state.total) {
        scaleDown(state, state.total - decision.desired, config)
      }
    }

    timeline.push(row)
  }

  // TODO: Compute metrics for both reactive and predictive clusters
  const metrics = {
    slowSeconds: 0,
    peakWaitMs: 0,
    peakP99Ms: 0,
    averageWaitMs: 0,
    slowRequests: 0,
    failedRequests: 0,
    peakBacklog: 0,
    podSeconds: 0,
    extraCostPercent: 0,
    overProvisioned: 0,
    timeToCover: 0,
  }

  return {
    scenario,
    config,
    timeline,
    seed,
    metrics,
  }
}

// Re-export types and utilities for use in features/tests
export type { SimConfig, SimResult, HPAPolicy, TimelineRow }
export { defaultConfig } from './types'
export { ReactiveHPA } from './reactive'
export { PredictiveHPA } from './predictive'
export {
  computeClusterMetrics,
  compareMetrics,
  generateSummary,
  createVerdictCard,
  type ClusterMetrics,
  type ComparisonMetrics,
  type ComparisonSummary,
  type VerdictCard,
} from './metrics'

// Re-export scenarios module
export { generateTraffic as generateScenarioTraffic, getScenarioMetadata, listScenarios } from './scenarios'
export type { ScenarioId, ScenarioMetadata } from './scenarios'

