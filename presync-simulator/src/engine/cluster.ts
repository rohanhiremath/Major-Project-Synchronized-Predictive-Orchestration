/**
 * Cluster simulation: pods, capacity, request serving, backlog, response time, SLA.
 * Section 4 of the engine design.
 */

import { SimConfig, ClusterState, Pod } from './types'
import { clamp, lognormalRandom } from './prng'
import { mulberry32 } from './prng'

/**
 * Create initial cluster state: N0 ready pods, all ready at t=0.
 * N0 = ceil(λ0 / (μ · u_target))
 */
export function initialClusterState(config: SimConfig): ClusterState {
  const n0 = Math.ceil(config.baselineRps / (config.podCapacityRps * config.targetUtilization))
  const clamped = clamp(n0, config.minReplicas, config.maxReplicas)

  const pods: Pod[] = Array.from({ length: clamped }, () => ({
    startTime: 0,
    schedulingDelay: 0,
    imagePullDelay: 0,
    readinessDelay: 0,
    readyAt: 0, // Already ready at t=0
  }))

  return {
    t: 0,
    ready: clamped,
    starting: 0,
    total: clamped,
    pods,
    capacity: clamped * config.podCapacityRps,
    backlog: 0,
    backlogCap: 0,
  }
}

/**
 * Promote starting pods that are ready.
 * Called at the top of each tick (before serving requests).
 * Counts how many pods have readyAt <= t.
 */
export function promoteReadyPods(state: ClusterState, t: number): void {
  let ready = 0
  for (const pod of state.pods) {
    // For backward compatibility and test helpers, handle pods with minimal readyAt
    const readyAt = typeof pod.readyAt === 'number' ? pod.readyAt : 0
    if (readyAt <= t) {
      ready++
    }
  }
  state.ready = ready
  state.starting = state.total - ready
}

/**
 * Serve requests at tick t.
 * Updates backlog, computes served/dropped.
 * Q_cap_t = C_t * W_max / 1000
 * served_t = min(C_t, Q_{t-1} + λ_t)
 * pending_t = Q_{t-1} + λ_t - served_t
 * Q_t = min(Q_cap_t, pending_t)
 * dropped_t = pending_t - Q_t
 */
export function serveRequests(
  state: ClusterState,
  traffic: number,
  config: SimConfig,
): { served: number; dropped: number; newBacklog: number } {
  // Backlog capacity
  state.backlogCap = (state.capacity * config.maxResponseMs) / 1000

  // How many can we serve this tick?
  const arriving = traffic
  const inQueue = state.backlog
  const totalDemand = inQueue + arriving
  const served = Math.min(state.capacity, totalDemand)

  // What doesn't get served?
  const pending = totalDemand - served

  // Queue what we can
  const newBacklog = Math.min(state.backlogCap, pending)

  // Drop the rest
  const dropped = pending - newBacklog

  return { served, dropped, newBacklog }
}

/**
 * Compute response time percentiles given utilization and backlog.
 * 
 * meanService = s / (1 - min(ρ_t, rhoCap))
 * queueWaitMs = 1000 * Q_t / C_t
 * 
 * p50 = ln(2) * meanService + queueWaitMs
 * p95 = -ln(0.05) * meanService + queueWaitMs
 * p99 = -ln(0.01) * meanService + queueWaitMs
 * 
 * All capped at W_max.
 */
export function computeResponseTimePercentiles(
  traffic: number,
  capacity: number,
  backlog: number,
  config: SimConfig,
): { p50: number; p95: number; p99: number } {
  if (capacity <= 0) {
    return {
      p50: config.maxResponseMs,
      p95: config.maxResponseMs,
      p99: config.maxResponseMs,
    }
  }

  const utilization = traffic / capacity
  const cappedUtil = Math.min(utilization, config.rhoCap)

  // Avoid division by zero
  if (cappedUtil >= 1) {
    return {
      p50: config.maxResponseMs,
      p95: config.maxResponseMs,
      p99: config.maxResponseMs,
    }
  }

  const queueWaitMs = (1000 * backlog) / capacity
  const meanService = config.serviceTimeMs / (1 - cappedUtil)

  // Percentile constants
  const LN2 = Math.log(2) // 0.693...
  const LN20 = -Math.log(0.05) // 2.996...
  const LN100 = -Math.log(0.01) // 4.605...

  const p50 = LN2 * meanService + queueWaitMs
  const p95 = LN20 * meanService + queueWaitMs
  const p99 = LN100 * meanService + queueWaitMs

  return {
    p50: Math.min(config.maxResponseMs, p50),
    p95: Math.min(config.maxResponseMs, p95),
    p99: Math.min(config.maxResponseMs, p99),
  }
}

/**
 * Compute response time given utilization and backlog.
 * W_t = min(W_max, s / (1 - min(ρ_t, rhoCap)) + 1000 * Q_t / C_t)
 * where s = serviceTimeMs, ρ = λ / C.
 * 
 * DEPRECATED: Use computeResponseTimePercentiles instead.
 */
export function computeResponseTime(
  traffic: number,
  capacity: number,
  backlog: number,
  config: SimConfig,
): number {
  if (capacity <= 0) return config.maxResponseMs

  const utilization = traffic / capacity
  const cappedUtil = Math.min(utilization, config.rhoCap)

  // Avoid division by zero
  if (cappedUtil >= 1) return config.maxResponseMs

  const queueWaitMs = (1000 * backlog) / capacity
  const serviceWaitMs = config.serviceTimeMs / (1 - cappedUtil)

  const total = serviceWaitMs + queueWaitMs
  return Math.min(config.maxResponseMs, total)
}

/**
 * Update the cluster state for one tick.
 * Promotes ready pods, computes capacity, serves requests, updates response time percentiles.
 */
export function updateClusterState(
  state: ClusterState,
  t: number,
  traffic: number,
  config: SimConfig,
): {
  served: number
  dropped: number
  responseTime: number
  responseTimePercentiles: { p50: number; p95: number; p99: number }
  violation: boolean
  slowRequests: number
} {
  // Promote pods that are ready
  promoteReadyPods(state, t)

  // Update capacity
  state.capacity = state.ready * config.podCapacityRps

  // Serve requests and update backlog
  const { served, dropped, newBacklog } = serveRequests(state, traffic, config)
  state.backlog = newBacklog

  // Compute response time percentiles
  const responseTimePercentiles = computeResponseTimePercentiles(
    traffic,
    state.capacity,
    state.backlog,
    config,
  )

  // For backward compatibility, use p95 as the main responseTime
  const responseTime = responseTimePercentiles.p95

  // SLA violation: p95 > slaMs
  const violation = responseTime > config.slaMs

  // Slow requests count
  const slowRequests = violation ? traffic : 0

  return { served, dropped, responseTime, responseTimePercentiles, violation, slowRequests }
}

/**
 * Scale up: add k pods starting at tick t.
 * Each pod goes through three stages:
 * 1. Scheduling: default 3s
 * 2. Image pull: default 15s
 * 3. Readiness: default 12s
 * Total: 30s by default (same as old startupDelay)
 * 
 * With variability enabled, each stage gets lognormal jitter (sigma 0.25).
 * Jitter is per-pod per-stage and seeded from the config and t.
 */
export function scaleUp(state: ClusterState, k: number, t: number, config: SimConfig): void {
  for (let i = 0; i < k; i++) {
    // Create seeded RNG for this pod's jitter (per-pod, per-scale-up request)
    const podSeed = (config.startupVariabilityEnabled ? 1 : 0) * 100000 + t * 1000 + i
    const rng = mulberry32(podSeed)

    let schedulingDelay = config.startupSchedulingDelay
    let imagePullDelay = config.startupImagePullDelay
    let readinessDelay = config.startupReadinessDelay

    // Apply lognormal jitter if enabled
    if (config.startupVariabilityEnabled) {
      schedulingDelay *= lognormalRandom(rng, config.startupVariabilitySigma)
      imagePullDelay *= lognormalRandom(rng, config.startupVariabilitySigma)
      readinessDelay *= lognormalRandom(rng, config.startupVariabilitySigma)
    }

    const pod: Pod = {
      startTime: t,
      schedulingDelay: Math.round(schedulingDelay * 1000) / 1000, // Round to milliseconds
      imagePullDelay: Math.round(imagePullDelay * 1000) / 1000,
      readinessDelay: Math.round(readinessDelay * 1000) / 1000,
      readyAt: t + schedulingDelay + imagePullDelay + readinessDelay,
    }

    state.pods.push(pod)
  }
  state.total = state.pods.length
  state.starting = state.total - state.ready
}

/**
 * Scale down: remove k pods.
 * Remove starting pods first (newest first), then ready pods.
 * Removal is immediate. Never removes below minReplicas.
 */
export function scaleDown(state: ClusterState, k: number, config?: SimConfig): void {
  let toRemove = k
  const minAllowed = config?.minReplicas ?? 2

  // Don't scale below minimum
  if (state.total - toRemove < minAllowed) {
    toRemove = Math.max(0, state.total - minAllowed)
  }

  let removed = 0

  // Remove starting pods first (from the end, newest first)
  for (let i = state.pods.length - 1; i >= 0 && removed < toRemove; i--) {
    const pod = state.pods[i]
    const readyAt = pod.readyAt ?? 0
    if (readyAt > state.ready) {
      // This is a starting pod
      state.pods.splice(i, 1)
      removed++
    }
  }

  // If we still need to remove, remove ready pods (from the end)
  for (let i = state.pods.length - 1; i >= 0 && removed < toRemove; i--) {
    state.pods.splice(i, 1)
    removed++
  }

  state.total = state.pods.length
  promoteReadyPods(state, state.t) // Recount ready
}
