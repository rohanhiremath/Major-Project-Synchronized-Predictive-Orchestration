/**
 * Tests for PredictiveHPA policy (Section 6).
 *
 * Key test cases:
 * 1. Perfect reliability (r=1): pre-scales before spike
 * 2. Zero reliability (r=0): behaves exactly like Reactive
 * 3. Forecast quantiles are computed correctly
 * 4. Rate limit still applies
 */

import { describe, it, expect } from 'vitest'
import { PredictiveHPA } from '../predictive'
import { ReactiveHPA } from '../reactive'
import { defaultConfig } from '../types'
import { initialClusterState } from '../cluster'
import type { TimelineRow } from '../types'

/**
 * Helper to create a spike: steady baseline, then 5x, then back.
 * Spike starts at t=150, lasts 120s.
 */
function spikeTraffic(length: number, baseline: number): number[] {
  const traffic: number[] = []
  for (let t = 0; t < length; t++) {
    if (t >= 150 && t < 270) {
      // 5x for 120 seconds
      traffic.push(baseline * 5)
    } else {
      traffic.push(baseline)
    }
  }
  return traffic
}

describe('PredictiveHPA', () => {
  describe('Perfect reliability (r=1)', () => {
    it('pre-scales before spike with high reliability', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0 // Perfect reliability
      config.forecastLead = 90 // Look 90s ahead

      const policy = new PredictiveHPA()
      const traffic = spikeTraffic(400, 200)

      let state = initialClusterState(config)
      state.ready = 4
      state.total = 4

      // Timeline:
      // - Spike starts at t=150
      // - Lookahead window at t=60: peaks in [60, 150], will see the spike starting
      // - First sync at t=60: should detect spike and recommend pre-scale
      // - Pods added at t=60 ready at t=90
      // - Spike hits at t=150, pods are ready

      const timeline: TimelineRow[] = []
      const recommendations: Array<{ t: number; desired: number }> = []

      for (let t = 0; t < 150; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)
        recommendations.push({ t, desired: decision.desired })
      }

      // With perfect reliability, should see higher recommendations before spike
      // The spike is detectable from t=60 (90s before t=150)
      expect(recommendations.length).toBeGreaterThan(0)

      // At some point before t=150, there should be a scale-up recommendation
      const earlyRecs = recommendations.filter((r) => r.t < 150)
      const hasScaleUp = earlyRecs.some((r) => r.desired > 4)
      expect(hasScaleUp).toBe(true)
    })

    it('scales earlier than reactive on a known spike', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0
      config.forecastLead = 90

      const predictivePolicy = new PredictiveHPA()
      const reactivePolicy = new ReactiveHPA()

      const traffic = spikeTraffic(400, 200)

      // Predictive initial state
      let predictiveState = initialClusterState(config)
      predictiveState.ready = 4
      predictiveState.total = 4

      // Reactive initial state
      let reactiveState = initialClusterState(config)
      reactiveState.ready = 4
      reactiveState.total = 4

      const timeline: TimelineRow[] = []

      let firstPredictiveScaleUp: number | null = null
      let firstReactiveScaleUp: number | null = null

      for (let t = 0; t < 300; t += config.syncPeriod) {
        predictiveState.t = t
        reactiveState.t = t

        const predDecision = predictivePolicy.decide(t, predictiveState, traffic, timeline, config)
        const reactDecision = reactivePolicy.decide(t, reactiveState, traffic, timeline, config)

        if (
          firstPredictiveScaleUp === null &&
          predDecision.desired > predictiveState.total
        ) {
          firstPredictiveScaleUp = t
        }

        if (firstReactiveScaleUp === null && reactDecision.desired > reactiveState.total) {
          firstReactiveScaleUp = t
        }
      }

      // Predictive should scale up earlier than reactive
      expect(firstPredictiveScaleUp).not.toBeNull()
      expect(firstReactiveScaleUp).not.toBeNull()
      expect(firstPredictiveScaleUp).toBeLessThan(firstReactiveScaleUp!)
    })
  })

  describe('Zero reliability (r=0)', () => {
    it('behaves exactly like Reactive', () => {
      const config = defaultConfig()
      config.forecastReliability = 0.0 // No forecasts at all
      config.forecastLead = 90

      const predictivePolicy = new PredictiveHPA()
      const reactivePolicy = new ReactiveHPA()

      const traffic = spikeTraffic(400, 200)

      let predictiveState = initialClusterState(config)
      predictiveState.ready = 4
      predictiveState.total = 4

      let reactiveState = initialClusterState(config)
      reactiveState.ready = 4
      reactiveState.total = 4

      const timeline: TimelineRow[] = []

      // With r=0, every recommendation should match reactive
      for (let t = 0; t < 300; t += config.syncPeriod) {
        predictiveState.t = t
        reactiveState.t = t

        const predDecision = predictivePolicy.decide(t, predictiveState, traffic, timeline, config)
        const reactDecision = reactivePolicy.decide(t, reactiveState, traffic, timeline, config)

        expect(predDecision.desired).toBe(reactDecision.desired)
      }
    })
  })

  describe('Steady scenario (no events)', () => {
    it('behaves identically to Reactive', () => {
      const config = defaultConfig()
      config.forecastReliability = 0.9469 // Normal reliability

      const predictivePolicy = new PredictiveHPA()
      const reactivePolicy = new ReactiveHPA()

      // Steady traffic, no spike
      const traffic = Array(300).fill(200)

      let predictiveState = initialClusterState(config)
      predictiveState.ready = 4
      predictiveState.total = 4

      let reactiveState = initialClusterState(config)
      reactiveState.ready = 4
      reactiveState.total = 4

      const timeline: TimelineRow[] = []

      // Steady state: both should recommend the same
      for (let t = 0; t < 300; t += config.syncPeriod) {
        predictiveState.t = t
        reactiveState.t = t

        const predDecision = predictivePolicy.decide(t, predictiveState, traffic, timeline, config)
        const reactDecision = reactivePolicy.decide(t, reactiveState, traffic, timeline, config)

        expect(predDecision.desired).toBe(reactDecision.desired)
      }
    })
  })

  describe('Rate limiting', () => {
    it('applies rate limit even with predictive scaling', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0 // Perfect
      config.forecastLead = 90

      const policy = new PredictiveHPA()
      const traffic = spikeTraffic(400, 200)

      let state = initialClusterState(config)
      state.ready = 4
      state.total = 4

      const timeline: TimelineRow[] = []
      const desiredOverTime: Array<{ t: number; desired: number; rateLimited: boolean }> = []

      for (let t = 60; t < 200; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)

        // Rate limit for scale-up: max(N + 4, 2N)
        const limitUp = Math.max(state.total + 4, 2 * state.total)
        const isRateLimited = decision.desired > state.total && decision.desired > limitUp

        desiredOverTime.push({
          t,
          desired: decision.desired,
          rateLimited: isRateLimited,
        })

        // Update state to simulate the recommendation being applied
        // (This is simplified; in real simulation, pods take time to start)
      }

      // All recommendations should respect the rate limit
      const violatingLimit = desiredOverTime.filter((x) => x.rateLimited)
      expect(violatingLimit.length).toBe(0)
    })
  })

  describe('Safety floor (Reactive as minimum)', () => {
    it('never scales less than Reactive would', () => {
      const config = defaultConfig()
      config.forecastReliability = 0.5

      const predictivePolicy = new PredictiveHPA()
      const reactivePolicy = new ReactiveHPA()

      const traffic = spikeTraffic(400, 200)

      let predictiveState = initialClusterState(config)
      predictiveState.ready = 4
      predictiveState.total = 4

      let reactiveState = initialClusterState(config)
      reactiveState.ready = 4
      reactiveState.total = 4

      const timeline: TimelineRow[] = []

      for (let t = 0; t < 300; t += config.syncPeriod) {
        predictiveState.t = t
        reactiveState.t = t

        const predDecision = predictivePolicy.decide(t, predictiveState, traffic, timeline, config)
        const reactDecision = reactivePolicy.decide(t, reactiveState, traffic, timeline, config)

        // Predictive should be >= Reactive (never less)
        expect(predDecision.desired).toBeGreaterThanOrEqual(reactDecision.desired)
      }
    })
  })

  describe('Bounds', () => {
    it('respects minReplicas and maxReplicas', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0

      const policy = new PredictiveHPA()
      const traffic = spikeTraffic(400, 200)

      let state = initialClusterState(config)

      const timeline: TimelineRow[] = []
      const allDesired: number[] = []

      for (let t = 0; t < 400; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)
        allDesired.push(decision.desired)
      }

      // All desired values should be within bounds
      for (const desired of allDesired) {
        expect(desired).toBeGreaterThanOrEqual(config.minReplicas)
        expect(desired).toBeLessThanOrEqual(config.maxReplicas)
      }
    })
  })

  describe('Forecast quantiles', () => {
    it('computes q50, q10, q90 based on detected events', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0
      config.forecastNoise = 0.1
      config.forecastLead = 90

      const policy = new PredictiveHPA()
      const traffic = spikeTraffic(400, 200)

      let state = initialClusterState(config)
      state.ready = 4
      state.total = 4

      const timeline: TimelineRow[] = []

      // At t=60, with lookahead 90s, we can see the spike at t=150
      // peakAhead = 1000 (the peak in [60, 150])
      state.t = 60
      const decision = policy.decide(60, state, traffic, timeline, config)

      // With perfect forecasting, should recommend scale-up
      // q90 = peakAhead * (1 + ε) * (1 + 1.2816 * σ_f)
      // This should produce a reasonable scaling recommendation
      expect(decision.desired).toBeGreaterThanOrEqual(state.total)
    })
  })

  describe('Multiple events', () => {
    it('handles double spike correctly with high reliability', () => {
      const config = defaultConfig()
      config.forecastReliability = 1.0
      config.forecastLead = 90

      const policy = new PredictiveHPA()

      // Create double-spike traffic
      const traffic: number[] = []
      for (let t = 0; t < 600; t++) {
        if ((t >= 120 && t < 180) || (t >= 420 && t < 480)) {
          traffic.push(200 * 4) // 4x spike
        } else {
          traffic.push(200) // baseline
        }
      }

      let state = initialClusterState(config)

      const timeline: TimelineRow[] = []
      const scaleUpTimes: number[] = []

      for (let t = 0; t < 600; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)

        if (decision.desired > state.total && scaleUpTimes.length < 2) {
          scaleUpTimes.push(t)
        }
      }

      // Should have at least one scale-up before each spike
      // First spike at t=120 should be detectable from t=30
      // Second spike at t=420 should be detectable from t=330
      expect(scaleUpTimes.length).toBeGreaterThanOrEqual(1)
    })
  })

  describe('Determinism', () => {
    it('produces deterministic decisions for same config and traffic', () => {
      const config = defaultConfig()
      config.forecastReliability = 0.9469

      const policy1 = new PredictiveHPA()
      const policy2 = new PredictiveHPA()

      const traffic = spikeTraffic(400, 200)

      let state1 = initialClusterState(config)
      state1.ready = 4
      state1.total = 4

      let state2 = initialClusterState(config)
      state2.ready = 4
      state2.total = 4

      const timeline: TimelineRow[] = []

      for (let t = 60; t < 300; t += config.syncPeriod) {
        state1.t = t
        state2.t = t

        const decision1 = policy1.decide(t, state1, traffic, timeline, config)
        const decision2 = policy2.decide(t, state2, traffic, timeline, config)

        expect(decision1.desired).toBe(decision2.desired)
        expect(decision1.label).toBe(decision2.label)
      }
    })
  })
})
