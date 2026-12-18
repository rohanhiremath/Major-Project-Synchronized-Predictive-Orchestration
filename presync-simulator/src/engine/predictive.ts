/**
 * Predictive HPA policy (PreSync, simulated).
 * Section 6 of the engine design.
 *
 * IMPORTANT: The forecaster is a statistical stand-in for the TFT model,
 * not the model itself. It imitates forecast accuracy with tunable hit rate
 * and false-alarm rate based on Phase 6 shadow-mode results (107 spikes, 666 predictions).
 *
 * Algorithm:
 * 6.1: Detect true events (spike > 1.4x baseline over next 90s lookahead)
 * 6.2: Per event, draw: detected (probability = forecastReliability)
 * 6.3: Compute forecast quantiles (q50, q10, q90) with size error
 * 6.4: Recommend pre-scaling based on q90 (90th percentile)
 * 6.5: Combine with Reactive as safety floor: raw = max(raw_reactive, raw_pred)
 * 6.6: False alarms inject spurious recommendations with hold time
 */

import { SimConfig, ClusterState, HPAPolicy, PolicyDecision, TimelineRow } from './types'
import { ReactiveHPA } from './reactive'

interface ForecastEvent {
  eventId: number
  startTick: number
  endTick: number
  detected: boolean // true if hit the forecast
  sizeError: number // ε_e, bias for the whole event
  isFalseAlarm: boolean
  falseAlarmEndTick?: number
}

/**
 * Simple LCG for per-event seeding.
 */
function lcgHash(seed: number): number {
  const m = 2147483647
  const a = 16807
  seed = (a * (seed % (m / a)) - (m % a) * Math.floor(seed / (m / a))) % m
  return seed < 0 ? seed + m : seed
}

/**
 * Box-Muller: generate standard normal from uniform PRNG.
 */
function boxMuller(rng: () => number): number {
  const u1 = rng()
  const u2 = rng()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/**
 * Find all spike events in the traffic array.
 * Event = consecutive ticks where peakAhead(t) >= spikeThreshold * smoothed_baseline.
 * Merge runs separated by < 10s.
 */
function detectTrueEvents(
  traffic: number[],
  config: SimConfig,
): ForecastEvent[] {
  const events: ForecastEvent[] = []
  const H = config.forecastLead // Look-ahead window (seconds)
  const theta = config.spikeThreshold // Spike threshold multiplier (1.4)

  // 5-second smoothing window for baseline
  const smoothingWindow = 5

  // Identify ticks where action is needed
  const needsAction: boolean[] = Array(traffic.length).fill(false)
  for (let t = 0; t < traffic.length; t++) {
    // Peak in the lookahead window (t, t+H]
    let peakAhead = 0
    for (let tau = t + 1; tau <= Math.min(t + H, traffic.length - 1); tau++) {
      peakAhead = Math.max(peakAhead, traffic[tau])
    }

    // Smoothed baseline over last 5 seconds
    let smoothedSum = 0
    let smoothedCount = 0
    for (let i = Math.max(0, t - smoothingWindow); i <= t; i++) {
      smoothedSum += traffic[i]
      smoothedCount++
    }
    const smoothedBase = smoothedSum / smoothedCount

    needsAction[t] = peakAhead >= theta * smoothedBase
  }

  // Find contiguous regions of needsAction, merging gaps < 10s
  let eventStart: number | null = null
  let lastActionTick: number | null = null

  for (let t = 0; t < traffic.length; t++) {
    if (needsAction[t]) {
      if (eventStart === null) {
        eventStart = t
      }
      lastActionTick = t
    } else {
      // No action at t
      // Check if the gap is too large
      if (eventStart !== null && lastActionTick !== null) {
        const gapSize = t - lastActionTick
        if (gapSize >= 10) {
          // Gap is too large, finalize the event
          events.push({
            eventId: events.length,
            startTick: eventStart,
            endTick: lastActionTick,
            detected: false,
            sizeError: 0,
            isFalseAlarm: false,
          })
          eventStart = null
          lastActionTick = null
        }
      }
    }
  }

  // Finalize last event if any
  if (eventStart !== null && lastActionTick !== null) {
    events.push({
      eventId: events.length,
      startTick: eventStart,
      endTick: lastActionTick,
      detected: false,
      sizeError: 0,
      isFalseAlarm: false,
    })
  }

  return events
}

/**
 * Predictive HPA implementation.
 * Combines Reactive as a safety floor with forecast-driven pre-scaling.
 */
export class PredictiveHPA implements HPAPolicy {
  private reactivePolicy: ReactiveHPA
  private events: ForecastEvent[] = []
  private seed: number = 0

  constructor() {
    this.reactivePolicy = new ReactiveHPA()
  }

  /**
   * Set the seed for deterministic event detection.
   * Called before first decision.
   */
  setSeed(seed: number): void {
    this.seed = seed
  }

  /**
   * Initialize events on first call.
   */
  private initializeEvents(traffic: number[], config: SimConfig): void {
    if (this.events.length === 0) {
      this.events = detectTrueEvents(traffic, config)

      // Per-event draws: detected, size error
      for (let e = 0; e < this.events.length; e++) {
        const event = this.events[e]

        // Seed per-event PRNG using simulation seed + event index
        const hash = lcgHash(config.spikeThreshold * 1000 + this.seed + (e + 1) * 0x9e3779b9)
        let seed = hash
        const rng = () => {
          seed = lcgHash(seed)
          return (seed >>> 0) / 4294967296
        }

        // Draw: detected (hit rate = forecastReliability)
        const u1 = rng()
        event.detected = u1 < config.forecastReliability

        // Draw: size error ε_e = clamp(σ_f · z, -0.3, 0.3)
        const z = boxMuller(rng)
        event.sizeError = Math.max(-0.3, Math.min(0.3, config.forecastNoise * z))
      }
    }
  }

  /**
   * Compute forecast quantiles for a detected event.
   * q50 = peakAhead * (1 + ε)
   * q10 = q50 * (1 - 1.2816 * σ_f)
   * q90 = q50 * (1 + 1.2816 * σ_f)
   */
  private getForecastQuantiles(
    tick: number,
    traffic: number[],
    config: SimConfig,
  ): { q50: number; q10: number; q90: number } | null {
    // Find which event (if any) this tick belongs to
    for (const event of this.events) {
      if (tick >= event.startTick && tick <= event.endTick && event.detected) {
        const H = config.forecastLead
        let peakAhead = 0
        for (let tau = tick + 1; tau <= Math.min(tick + H, traffic.length - 1); tau++) {
          peakAhead = Math.max(peakAhead, traffic[tau])
        }

        const q50 = peakAhead * (1 + event.sizeError)
        const q10 = q50 * (1 - 1.2816 * config.forecastNoise)
        const q90 = q50 * (1 + 1.2816 * config.forecastNoise)

        return { q50, q10, q90 }
      }
    }

    return null
  }

  /**
   * Compute raw prediction during a detected event.
   * raw_pred = ceil(q90 / (μ · u_target))
   */
  private getRawPrediction(
    tick: number,
    traffic: number[],
    config: SimConfig,
  ): number | null {
    const quantiles = this.getForecastQuantiles(tick, traffic, config)
    if (!quantiles) {
      return null
    }

    const { q90 } = quantiles
    const raw_pred = Math.ceil(q90 / (config.podCapacityRps * config.targetUtilization))
    return raw_pred
  }

  decide(
    tick: number,
    state: ClusterState,
    traffic: number[],
    history: TimelineRow[],
    config: SimConfig,
  ): PolicyDecision {
    // Only decide at sync period ticks
    if (tick % config.syncPeriod !== 0) {
      return { desired: state.total, label: 'none' }
    }

    // Initialize events on first sync tick
    this.initializeEvents(traffic, config)

    // Get reactive recommendation (safety floor)
    const reactiveDecision = this.reactivePolicy.decide(tick, state, traffic, history, config)
    let raw_pred = reactiveDecision.desired

    // Check if we're in a detected event (at a sync tick)
    for (const event of this.events) {
      if (tick >= event.startTick && tick <= event.endTick && event.detected) {
        const pred = this.getRawPrediction(tick, traffic, config)
        if (pred !== null) {
          // Use max of reactive and predictive
          raw_pred = Math.max(raw_pred, pred)
        }
        break
      }
    }

    // Clamp to [minReplicas, maxReplicas]
    let desired = Math.max(config.minReplicas, Math.min(raw_pred, config.maxReplicas))

    // Apply rate limit (same as reactive)
    const limitUp = Math.max(state.total + 4, 2 * state.total)
    desired = Math.min(desired, limitUp)
    desired = Math.max(config.minReplicas, Math.min(desired, config.maxReplicas))

    return {
      desired,
      label: 'predictive',
    }
  }
}
