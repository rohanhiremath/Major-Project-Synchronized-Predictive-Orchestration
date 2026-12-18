/**
 * Metrics computation and comparison.
 * Section 7 of the engine design.
 *
 * Computes per-cluster metrics from simulation timeline:
 * - Slow seconds (SLA violations)
 * - Peak response time
 * - Average response time
 * - Pod-seconds (cost proxy)
 * - Over-provisioned pod-seconds
 * - Time to recover (cover)
 *
 * Compares two runs and generates plain-English summaries that are
 * never fabricated — always grounded in computed values.
 */

import type { TimelineRow, SimConfig } from './types'

// Re-export for tests
export type { TimelineRow }

export interface ClusterMetrics {
  slowSeconds: number // Σ 1[p95_t > slaMs]
  peakResponseMs: number // max p95_t
  peakP99Ms: number // max p99_t
  averageResponseMs: number // mean p95_t
  podSeconds: number // Σ N_t
  overProvisionedSeconds: number // Σ max(0, N_t - ceil(λ_t / (μ · 0.9)))
  timeToRecoverSeconds: number | null // First t where C_t >= λ_t / 0.9 for 10 consecutive s
  failedRequests: number // Σ dropped_t
}

export interface ComparisonMetrics {
  deltaSlowSeconds: number // reactive - predictive
  deltaPeakResponseMs: number
  deltaAverageResponseMs: number
  deltaPodSeconds: number // positive = predictive costs more
  deltaOverProvisionedSeconds: number
  deltaTimeToRecoverSeconds: number | null
  deltaFailedRequests: number
}

export interface ComparisonSummary {
  reactive: ClusterMetrics
  predictive: ClusterMetrics
  delta: ComparisonMetrics
  verdict: string // Plain-English summary (1-2 sentences)
}

/**
 * Compute metrics for a single cluster run.
 */
export function computeClusterMetrics(
  timeline: TimelineRow[],
  config: SimConfig,
): ClusterMetrics {
  if (timeline.length === 0) {
    return {
      slowSeconds: 0,
      peakResponseMs: 0,
      peakP99Ms: 0,
      averageResponseMs: 0,
      podSeconds: 0,
      overProvisionedSeconds: 0,
      timeToRecoverSeconds: null,
      failedRequests: 0,
    }
  }

  // Slow seconds: count ticks where p95 > slaMs
  let slowSeconds = 0
  for (const row of timeline) {
    if (row.violation) {
      slowSeconds++
    }
  }

  // Peak p95 response time
  let peakResponseMs = 0
  for (const row of timeline) {
    peakResponseMs = Math.max(peakResponseMs, row.responseTimePercentiles.p95)
  }

  // Peak p99 response time
  let peakP99Ms = 0
  for (const row of timeline) {
    peakP99Ms = Math.max(peakP99Ms, row.responseTimePercentiles.p99)
  }

  // Average p95 response time
  let responseSum = 0
  for (const row of timeline) {
    responseSum += row.responseTimePercentiles.p95
  }
  const averageResponseMs = timeline.length > 0 ? responseSum / timeline.length : 0

  // Pod-seconds (cost proxy)
  let podSeconds = 0
  for (const row of timeline) {
    podSeconds += row.total
  }

  // Over-provisioned pod-seconds
  // over = Σ max(0, N_t - ceil(λ_t / (μ · 0.9)))
  let overProvisionedSeconds = 0
  for (const row of timeline) {
    const idealPods = Math.ceil(row.traffic / (config.podCapacityRps * 0.9))
    const excess = Math.max(0, row.total - idealPods)
    overProvisionedSeconds += excess
  }

  // Time to recover (cover)
  // First t where C_t >= λ_t / 0.9 for 10 consecutive seconds
  let timeToRecoverSeconds: number | null = null
  for (let i = 0; i < timeline.length; i++) {
    // Check if we have 10 consecutive ticks of ok capacity starting at i
    let hasFullWindow = true
    for (let j = i; j < Math.min(i + 10, timeline.length); j++) {
      const checkRow = timeline[j]
      const checkMinCapacity = checkRow.traffic / 0.9
      if (checkRow.capacity < checkMinCapacity) {
        hasFullWindow = false
        break
      }
    }
    if (hasFullWindow && i + 10 <= timeline.length) {
      timeToRecoverSeconds = timeline[i].t
      break
    }
  }

  // Failed requests (dropped due to timeout)
  let failedRequests = 0
  for (const row of timeline) {
    failedRequests += row.dropped
  }

  return {
    slowSeconds,
    peakResponseMs,
    peakP99Ms,
    averageResponseMs,
    podSeconds,
    overProvisionedSeconds,
    timeToRecoverSeconds,
    failedRequests,
  }
}

/**
 * Compare two cluster runs and compute deltas.
 */
export function compareMetrics(
  reactive: ClusterMetrics,
  predictive: ClusterMetrics,
): ComparisonMetrics {
  return {
    deltaSlowSeconds: reactive.slowSeconds - predictive.slowSeconds, // positive = predictive better
    deltaPeakResponseMs: reactive.peakResponseMs - predictive.peakResponseMs,
    deltaAverageResponseMs: reactive.averageResponseMs - predictive.averageResponseMs,
    deltaPodSeconds: predictive.podSeconds - reactive.podSeconds, // positive = predictive costs more
    deltaOverProvisionedSeconds: reactive.overProvisionedSeconds - predictive.overProvisionedSeconds,
    deltaTimeToRecoverSeconds:
      reactive.timeToRecoverSeconds !== null && predictive.timeToRecoverSeconds !== null
        ? reactive.timeToRecoverSeconds - predictive.timeToRecoverSeconds
        : null,
    deltaFailedRequests: reactive.failedRequests - predictive.failedRequests,
  }
}

/**
 * Generate a plain-English summary comparing two runs.
 * Never fabricates numbers — only uses computed metrics.
 * Honest about trade-offs: if Predictive costs more, says so.
 */
export function generateSummary(
  reactive: ClusterMetrics,
  predictive: ClusterMetrics,
  delta: ComparisonMetrics,
): string {
  const parts: string[] = []

  // Primary metric: slow seconds (SLA violations)
  if (delta.deltaSlowSeconds > 0) {
    parts.push(
      `Predictive reduced user-facing slowness from ${reactive.slowSeconds}s to ${predictive.slowSeconds}s.`,
    )
  } else if (delta.deltaSlowSeconds < 0) {
    parts.push(
      `Reactive had fewer SLA violations (${reactive.slowSeconds}s vs ${predictive.slowSeconds}s).`,
    )
  } else if (reactive.slowSeconds === 0) {
    parts.push('Both stayed within the SLA in this run.')
  } else {
    parts.push(`Both had ${reactive.slowSeconds}s of SLA violations.`)
  }

  // Secondary metric: cost (pod-seconds)
  // Mention pod-seconds only if there's a meaningful difference
  if (delta.deltaPodSeconds > 0) {
    const costDelta = Math.round((delta.deltaPodSeconds / reactive.podSeconds) * 100)
    parts.push(
      `Predictive's extra capacity cost ${Math.abs(delta.deltaPodSeconds)} pod-seconds (${costDelta}% more).`,
    )
  } else if (delta.deltaPodSeconds < 0) {
    const costDelta = Math.round((Math.abs(delta.deltaPodSeconds) / reactive.podSeconds) * 100)
    parts.push(
      `Predictive was more efficient, using ${Math.abs(delta.deltaPodSeconds)} fewer pod-seconds (${costDelta}% less).`,
    )
  }

  // Tertiary: recovery time (how early predictive scaled)
  if (delta.deltaTimeToRecoverSeconds !== null && delta.deltaTimeToRecoverSeconds > 0) {
    parts.push(
      `Predictive scaled ready ${Math.round(delta.deltaTimeToRecoverSeconds)}s earlier.`,
    )
  } else if (
    delta.deltaTimeToRecoverSeconds !== null &&
    delta.deltaTimeToRecoverSeconds < 0
  ) {
    parts.push(
      `Reactive scaled ready ${Math.round(Math.abs(delta.deltaTimeToRecoverSeconds))}s earlier.`,
    )
  }

  // Merge parts into 1-2 sentences
  if (parts.length === 0) {
    return 'Both clusters behaved identically in this run.'
  }

  if (parts.length === 1) {
    return parts[0]
  }

  // Combine first two, then add third if present
  let summary = parts[0] + ' ' + parts[1]
  if (parts.length > 2) {
    summary += ' ' + parts[2]
  }

  return summary
}

/**
 * Generate a verdict summary with brief key metrics for the UI.
 * Returns an object for rendering in a summary card.
 */
export interface VerdictCard {
  title: string // "Reactive" or "Predictive"
  slowSeconds: number
  peakResponseMs: number // p95
  peakP99Ms: number // p99
  podSeconds: number
  failedRequests: number
  timeToRecoverSeconds: number | null
}

export function createVerdictCard(title: string, metrics: ClusterMetrics): VerdictCard {
  return {
    title,
    slowSeconds: metrics.slowSeconds,
    peakResponseMs: metrics.peakResponseMs,
    peakP99Ms: metrics.peakP99Ms,
    podSeconds: metrics.podSeconds,
    failedRequests: metrics.failedRequests,
    timeToRecoverSeconds: metrics.timeToRecoverSeconds,
  }
}
