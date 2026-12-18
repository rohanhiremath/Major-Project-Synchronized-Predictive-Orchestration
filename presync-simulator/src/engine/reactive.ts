/**
 * Reactive HPA policy (standard Kubernetes autoscaler).
 * Section 5 of the engine design.
 *
 * Algorithm (Section 5):
 * 5.1: Observe utilization from (tick - metricLag), clamped to [0, 1]
 * 5.2: Compute raw = ceil(ratio · R) if ratio outside tolerance, else N
 * 5.3: Stabilization: scale-up = raw (immediate), scale-down = max from window
 * 5.4: Rate limit: scale-up max(N+4, 2N), clamp to [min, max]
 */

import { SimConfig, ClusterState, HPAPolicy, PolicyDecision, TimelineRow } from './types'

interface StabilizationEntry {
  tick: number
  raw: number // Raw recommendation at this sync tick
}

/**
 * Reactive HPA implementation.
 * Observes past utilization (with metric lag L) and recommends scale-up/down
 * with rate limits and stabilization window.
 */
export class ReactiveHPA implements HPAPolicy {
  private stabilizationHistory: StabilizationEntry[] = []

  decide(
    tick: number,
    state: ClusterState,
    traffic: number[],
    _history: TimelineRow[],
    config: SimConfig,
  ): PolicyDecision {
    // Only decide at sync period ticks
    if (tick % config.syncPeriod !== 0) {
      return { desired: state.total, label: 'none' }
    }

    // 5.1: Observe utilization from (tick - metricLag)
    // u_obs(t) = clamp( λ(t - L) / (R_t · μ), 0, 1 )
    const observedTick = Math.max(0, tick - config.metricLag)
    const observedTraffic = traffic[observedTick]
    const capacity = state.ready * config.podCapacityRps
    let u_obs = capacity > 0 ? observedTraffic / capacity : 0
    u_obs = Math.max(0, Math.min(u_obs, 1)) // clamp to [0, 1]

    // 5.2: Raw recommendation (every sync period)
    // ratio = u_obs / u_target
    // if |ratio - 1| <= tol: raw = N
    // else: raw = ceil(ratio · R)
    // if raw < N and ratio > 1: raw = N (never 'scale up' to fewer than N)
    const ratio = u_obs / config.targetUtilization
    let raw: number

    if (Math.abs(ratio - 1) <= config.tolerance) {
      // Inside tolerance band: no change
      raw = state.total
    } else {
      // Outside tolerance: compute raw = ceil(ratio · R)
      raw = Math.ceil(ratio * state.ready)
      // If this would be a scale-down but we're overloaded, don't scale down
      if (raw < state.total && ratio > 1) {
        raw = state.total
      }
    }

    // Clamp to [minReplicas, maxReplicas]
    raw = Math.max(config.minReplicas, Math.min(raw, config.maxReplicas))

    // 5.3: Stabilization (same shape as Kubernetes)
    // Keep history of (tick, raw) at every sync tick
    this.stabilizationHistory.push({ tick, raw })

    // up = raw (scale-up has no window, responds immediately)
    const up = raw

    // down = max(raw, max of recommendations with time > t - W_down)
    const windowStart = tick - config.scaleDownWindow
    const windowRecs = this.stabilizationHistory
      .filter((e) => e.tick > windowStart)
      .map((e) => e.raw)
    const down = windowRecs.length > 0 ? Math.max(...windowRecs) : raw

    // rec = N (current)
    let rec = state.total
    // if rec < up: rec = up
    if (rec < up) {
      rec = up
    }
    // if rec > down: rec = down
    if (rec > down) {
      rec = down
    }

    // 5.4: Rate limit
    // limitUp = max(N + 4, 2N)
    const limitUp = Math.max(state.total + 4, 2 * state.total)
    let desired = Math.min(rec, limitUp)

    // Final clamp to [minReplicas, maxReplicas]
    desired = Math.max(config.minReplicas, Math.min(desired, config.maxReplicas))

    return { desired, label: 'reactive' }
  }
}
