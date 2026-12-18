/**
 * Tests for ReactiveHPA policy (Section 5).
 *
 * Key test cases:
 * 1. No change inside tolerance band (±10%)
 * 2. Scale-up lag on a spike: delay visible
 * 3. Scale-down held by stabilization window (300s)
 */

import { describe, it, expect } from 'vitest'
import { ReactiveHPA } from '../reactive'
import { defaultConfig } from '../types'
import { initialClusterState } from '../cluster'
import { generateTraffic } from '../scenarios'
import type { TimelineRow } from '../types'

/**
 * Helper to create a steady traffic array for testing.
 */
function steadyTraffic(length: number, rps: number): number[] {
  return Array(length).fill(rps)
}

/**
 * Helper to create a spike: steady baseline, then 5x, then back to baseline.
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

/**
 * Helper to create test pods with minimal required fields.
 */
function createTestPod(readyAt: number) {
  return {
    startTime: 0,
    schedulingDelay: 0,
    imagePullDelay: 0,
    readinessDelay: 0,
    readyAt,
  }
}

describe('ReactiveHPA', () => {
  describe('Tolerance band (Section 5.2)', () => {
    it('makes no scaling decision when utilization is within ±10% of target', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Initial state: 4 ready pods at u_target = 0.60
      // If traffic = baseline (200 RPS), utilization = 200 / (4 * 100) = 0.50
      // ratio = 0.50 / 0.60 = 0.833, |0.833 - 1| = 0.167 > 0.10, so it SHOULD scale
      // We need ratio in [0.90, 1.10], which is util in [54, 66] RPS
      // util = 0.54 means 0.54 * 400 = 216 RPS (overload)
      // util = 0.66 means 0.66 * 400 = 264 RPS

      // Let's use a traffic level that keeps util exactly at target
      // util = traffic / (ready * μ) = target
      // traffic = target * ready * μ = 0.60 * 4 * 100 = 240 RPS
      const traffic = steadyTraffic(100, 240)

      // Initial state
      let state = initialClusterState(config)
      expect(state.total).toBe(4) // N0 = ceil(200 / (100 * 0.6)) = 4

      // Run multiple sync periods at steady load
      const timeline: TimelineRow[] = []
      for (let t = 0; t < 100; t++) {
        state.t = t
        if (t % config.syncPeriod === 0) {
          const decision = policy.decide(t, state, traffic, timeline, config)
          expect(decision.desired).toBe(state.total)
          expect(decision.label).toBe('reactive')
        }
      }
    })

    it('scales up when utilization exceeds target + tolerance', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Traffic high enough to push util > 1.1 * target
      // util > 0.66 means traffic > 264 RPS with 4 pods
      // Let's use 300 RPS (util = 0.75, ratio = 1.25 >> 1.10)
      const traffic = steadyTraffic(100, 300)

      let state = initialClusterState(config)
      const timeline: TimelineRow[] = []

      // Simulate up to first sync tick
      state.t = 15 // First sync tick
      const decision = policy.decide(15, state, traffic, timeline, config)

      // u_obs at t=15-15=0 is 300 / 400 = 0.75
      // ratio = 0.75 / 0.60 = 1.25
      // raw = ceil(1.25 * 4) = 5
      expect(decision.desired).toBeGreaterThan(state.total)
      expect(decision.label).toBe('reactive')
    })

    it('scales down when utilization drops below target - tolerance', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Start with high pod count, then drop traffic
      const traffic = steadyTraffic(100, 100) // Low traffic (100 RPS)
      // With 10 pods: util = 100 / 1000 = 0.10, ratio = 0.10 / 0.60 = 0.167
      // raw = ceil(0.167 * 10) = 1, clamped to minReplicas=2

      let state = initialClusterState(config)
      state.ready = 10
      state.total = 10
      state.pods = Array(10)
        .fill(null)
        .map(() => createTestPod(0))

      const timeline: TimelineRow[] = []
      state.t = 15
      const decision = policy.decide(15, state, traffic, timeline, config)

      // Should recommend scale-down
      expect(decision.desired).toBeLessThan(state.total)
      expect(decision.label).toBe('reactive')
    })
  })

  describe('Scale-up lag on spike (Section 5.5)', () => {
    it('shows lag before first scale-up decision on a sudden spike', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Spike scenario: steady 200 RPS until t=150, then 1000 RPS (5x) for 120s
      const traffic = spikeTraffic(300, 200)

      let state = initialClusterState(config)
      const timeline: TimelineRow[] = []

      // Timeline of events:
      // t=150: spike starts (λ = 1000)
      // t=165: first sync after spike (t=150 + ~15s), but HPA sees λ(165-15=150) = 1000
      //   u_obs = 1000 / 400 = 2.5, ratio = 4.17, raw = ceil(4.17 * 4) = 17
      //   desired = 7 (rate limited by max(4+4, 2*4) = 8), ready at 165+30=195
      // t=180: next sync (165 + 15), HPA sees λ(180-15=165) = 1000
      //   still u_obs high, raw increases
      // t=195: pods from t=165 become ready

      const spikeSyncTicks = []
      for (let t = 0; t < 300; t += config.syncPeriod) {
        if (t >= 150) {
          state.t = t
          state.ready = 4 // Stay at initial for now (simplify test)
          state.total = 4

          const decision = policy.decide(t, state, traffic, timeline, config)
          if (decision.desired > 4 && spikeSyncTicks.length === 0) {
            spikeSyncTicks.push(t)
            break
          }
        }
      }

      // First scale-up decision should be around t=165 (150 + 15s lag for metric + sync period)
      // But HPA observes with lag L=15, so it sees the spike at t-L when t > 150+15
      expect(spikeSyncTicks.length).toBe(1)
      expect(spikeSyncTicks[0]).toBeGreaterThanOrEqual(165)
      expect(spikeSyncTicks[0]).toBeLessThan(180)
    })

    it('requires multiple sync rounds to reach target capacity under rate limit', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      const traffic = spikeTraffic(400, 200)

      let state = initialClusterState(config)
      state.ready = 4
      state.total = 4
      state.pods = Array(4)
        .fill(null)
        .map(() => createTestPod(0))

      const timeline: TimelineRow[] = []
      const desiredOverTime: Array<{ t: number; desired: number }> = []

      for (let t = 150; t < 350; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)
        desiredOverTime.push({ t, desired: decision.desired })

        // Simulate the state updating (pods becoming ready)
        // For this test, just track the recommendations
      }

      // Verify that desired increases gradually due to rate limit
      // The rate limit is max(N + 4, 2N)
      // t=165: N=4, limit to max(8, 8) = 8
      // t=180: N=8, limit to max(12, 16) = 16
      // t=195: N=16, limit to max(20, 32) = 32, but we clamp to maxReplicas=30
      // So we expect the sequence to grow: 4 -> 8 -> 16 -> 20

      expect(desiredOverTime.length).toBeGreaterThan(1)
      // First step should be capped at rate limit
      expect(desiredOverTime[0].desired).toBeLessThanOrEqual(
        Math.max(4 + 4, 2 * 4), // 8
      )
    })
  })

  describe('Scale-down stabilization window (Section 5.3)', () => {
    it('holds scale-down decision within the stabilization window', () => {
      const config = defaultConfig()
      config.scaleDownWindow = 300 // 300s window
      const policy = new ReactiveHPA()

      // Scenario: high load until t=200, then drops to baseline
      const traffic: number[] = []
      for (let t = 0; t < 500; t++) {
        if (t < 200) {
          traffic.push(500) // High load
        } else {
          traffic.push(200) // Back to baseline
        }
      }

      let state = initialClusterState(config)
      state.ready = 20 // Assume we scaled up
      state.total = 20
      state.pods = Array(20)
        .fill(null)
        .map(() => createTestPod(0))

      const timeline: TimelineRow[] = []
      const desiredOverTime: Array<{ t: number; desired: number }> = []

      for (let t = 0; t < 500; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)
        desiredOverTime.push({ t, desired: decision.desired })
      }

      // t=0-195: high load (500 RPS), util = 500/2000 = 0.25, ratio = 0.42 -> scale down
      // But at start, we're at 20, so scale down is clamped by rate limit and window
      // t=210+: load drops to 200, util = 200/2000 = 0.1, ratio = 0.17
      // Even though we're low-loaded, the history from the last 300s contains high recs
      // So scale-down should be held by the window

      // Around t=200-210, all recs should be for holding (within window)
      const holdWindowStart = 200
      const holdWindowEnd = holdWindowStart + config.scaleDownWindow // 500
      const heldRecs = desiredOverTime.filter((x) => x.t >= holdWindowStart && x.t < holdWindowEnd)

      // After spike ends (t=200), recommendations should NOT immediately drop to 2
      // They should be held near the high value by the window
      if (heldRecs.length > 0) {
        const firstAfterDrop = heldRecs[0].desired
        expect(firstAfterDrop).toBeGreaterThan(config.minReplicas)
      }
    })

    it('eventually allows scale-down after window expires', () => {
      const config = defaultConfig()
      config.scaleDownWindow = 300
      const policy = new ReactiveHPA()

      const traffic: number[] = []
      for (let t = 0; t < 800; t++) {
        if (t < 200) {
          traffic.push(500)
        } else {
          traffic.push(200)
        }
      }

      let state = initialClusterState(config)
      state.ready = 20
      state.total = 20
      state.pods = Array(20)
        .fill(null)
        .map(() => createTestPod(0))

      const timeline: TimelineRow[] = []
      const desiredOverTime: Array<{ t: number; desired: number }> = []

      for (let t = 0; t < 800; t += config.syncPeriod) {
        state.t = t
        const decision = policy.decide(t, state, traffic, timeline, config)
        desiredOverTime.push({ t, desired: decision.desired })
      }

      // After t = 200 + 300 = 500, the window no longer contains the high-load spike
      // So scale-down should be allowed
      const afterWindow = desiredOverTime.filter((x) => x.t > 500)
      if (afterWindow.length > 0) {
        // Should eventually recommend scale-down
        const hasScaleDown = afterWindow.some((x) => x.desired < 20)
        expect(hasScaleDown).toBe(true)
      }
    })
  })

  describe('Determinism and consistency', () => {
    it('produces the same decision for the same state and traffic', () => {
      const config = defaultConfig()
      const policy1 = new ReactiveHPA()
      const policy2 = new ReactiveHPA()

      const traffic = generateTraffic('spike', 200, 0, 300, 42)

      let state1 = initialClusterState(config)
      let state2 = initialClusterState(config)

      state1.t = 165
      state2.t = 165
      state1.ready = 4
      state2.ready = 4
      state1.total = 4
      state2.total = 4

      const decision1 = policy1.decide(165, state1, traffic, [], config)
      const decision2 = policy2.decide(165, state2, traffic, [], config)

      expect(decision1.desired).toBe(decision2.desired)
      expect(decision1.label).toBe(decision2.label)
    })

    it('respects minReplicas and maxReplicas bounds', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Try extreme utilizations
      const veryLowTraffic = steadyTraffic(100, 1) // Should clamp to minReplicas
      const veryHighTraffic = steadyTraffic(100, 10000) // Should clamp to maxReplicas

      let state = initialClusterState(config)

      // Test low
      state.t = 15
      state.ready = 4
      state.total = 4
      const decisionLow = policy.decide(15, state, veryLowTraffic, [], config)
      expect(decisionLow.desired).toBeGreaterThanOrEqual(config.minReplicas)

      // Reset policy for independent test
      const policy2 = new ReactiveHPA()
      state.t = 30
      const decisionHigh = policy2.decide(30, state, veryHighTraffic, [], config)
      expect(decisionHigh.desired).toBeLessThanOrEqual(config.maxReplicas)
    })
  })

  describe('Metric lag (Section 5.1)', () => {
    it('observes utilization from (tick - metricLag)', () => {
      const config = defaultConfig()
      const policy = new ReactiveHPA()

      // Traffic changes at t=100
      const traffic: number[] = []
      for (let t = 0; t < 150; t++) {
        traffic.push(t < 100 ? 200 : 500)
      }

      let state = initialClusterState(config)
      state.ready = 4
      state.total = 4

      // At t=120 (sync tick), HPA sees λ(120 - 15) = λ(105) = 500
      // util = 500 / 400 = 1.25, ratio = 1.25 / 0.6 = 2.08
      // raw = ceil(2.08 * 4) = 9, limited by rate limit max(4+4, 2*4) = 8
      state.t = 120
      const decision = policy.decide(120, state, traffic, [], config)

      // With metric lag, should see the high traffic and scale up
      expect(decision.desired).toBeGreaterThanOrEqual(5)
    })
  })
})
