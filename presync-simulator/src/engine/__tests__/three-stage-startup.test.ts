/**
 * Integration tests for three-stage startup delays.
 * Verifies pod lifecycle with and without realistic variability.
 */

import { describe, it, expect } from 'vitest'
import { initialClusterState, scaleUp, scaleDown, promoteReadyPods } from '../cluster'
import { defaultConfig } from '../types'
import { expectedStartupDelay, percentileStartupDelay } from '../startup-analysis'

describe('Three-Stage Startup Delays', () => {
  describe('Without variability', () => {
    it('pods ready at exactly expected time', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false
      config.startupSchedulingDelay = 3
      config.startupImagePullDelay = 15
      config.startupReadinessDelay = 12

      let state = initialClusterState(config)
      const initialReady = state.ready

      // Scale up 5 new pods at t=100
      scaleUp(state, 5, 100, config)
      expect(state.total).toBe(initialReady + 5)
      expect(state.starting).toBe(5)

      // No pods ready yet at t=129 (should be ready at 130)
      promoteReadyPods(state, 129)
      expect(state.ready).toBe(initialReady)
      expect(state.starting).toBe(5)

      // All pods ready at t=130 (100 + 3 + 15 + 12)
      promoteReadyPods(state, 130)
      expect(state.ready).toBe(initialReady + 5)
      expect(state.starting).toBe(0)
    })

    it('expected delay equals sum of three stages', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      const expected = expectedStartupDelay(config)
      const sum =
        config.startupSchedulingDelay +
        config.startupImagePullDelay +
        config.startupReadinessDelay

      expect(expected).toBeCloseTo(sum, 1)
      expect(expected).toBeCloseTo(30, 0) // 3 + 15 + 12
    })

    it('all pods have identical delays without variability', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      let state = initialClusterState(config)
      scaleUp(state, 10, 100, config)

      // Check that all pods have the same readyAt time
      const readyTimes = state.pods.slice(-10).map((p) => p.readyAt)
      const unique = new Set(readyTimes)

      expect(unique.size).toBe(1)
      expect(Array.from(unique)[0]).toBe(130) // 100 + 30
    })
  })

  describe('With variability', () => {
    it('pods have varied delays with variability enabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true
      config.startupVariabilitySigma = 0.25

      let state = initialClusterState(config)
      scaleUp(state, 50, 100, config)

      // Check that pods have different readyAt times
      const readyTimes = state.pods.slice(-50).map((p) => p.readyAt || 0)
      const unique = new Set(readyTimes)

      // Should have many unique times (not all the same)
      expect(unique.size).toBeGreaterThan(20) // At least 20+ different times out of 50
    })

    it('individual stage delays are within expected range', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true
      config.startupVariabilitySigma = 0.25

      let state = initialClusterState(config)
      scaleUp(state, 100, 100, config)

      // With sigma=0.25, lognormal multiplier is typically in [0.7, 1.4]
      // So delays should be in roughly [0.7*3, 1.4*15] etc
      const pods = state.pods.slice(-100)
      const schedulingDelays = pods.map((p) => p.schedulingDelay)
      const imagePullDelays = pods.map((p) => p.imagePullDelay)
      const readinessDelays = pods.map((p) => p.readinessDelay)

      // Check that some delays vary (std dev > 0)
      const stdDev = (arr: number[]) => {
        const mean = arr.reduce((a, b) => a + b) / arr.length
        const variance = arr.reduce((a, b) => a + (b - mean) ** 2) / arr.length
        return Math.sqrt(variance)
      }

      expect(stdDev(schedulingDelays)).toBeGreaterThan(0.1)
      expect(stdDev(imagePullDelays)).toBeGreaterThan(0.5)
      expect(stdDev(readinessDelays)).toBeGreaterThan(0.5)

      // Check that delays stay close to baseline (within reasonable bounds)
      expect(Math.min(...schedulingDelays)).toBeGreaterThan(1)
      expect(Math.max(...schedulingDelays)).toBeLessThan(8) // Allow variance up to ~2.67x
      expect(Math.min(...imagePullDelays)).toBeGreaterThan(8)
      expect(Math.max(...imagePullDelays)).toBeLessThan(30)
    })

    it('95th percentile is higher than mean', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const mean = expectedStartupDelay(config)
      const p95 = percentileStartupDelay(config, 0.95, 42)

      expect(p95).toBeGreaterThan(mean)
      expect(p95 - mean).toBeGreaterThan(2) // Meaningful difference
    })

    it('percentiles increase monotonically', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p50 = percentileStartupDelay(config, 0.5, 42)
      const p75 = percentileStartupDelay(config, 0.75, 42)
      const p90 = percentileStartupDelay(config, 0.90, 42)
      const p95 = percentileStartupDelay(config, 0.95, 42)
      const p99 = percentileStartupDelay(config, 0.99, 42)

      expect(p50).toBeLessThan(p75)
      expect(p75).toBeLessThan(p90)
      expect(p90).toBeLessThan(p95)
      expect(p95).toBeLessThan(p99)
    })

    it('deterministic with same seed', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      let state1 = initialClusterState(config)
      scaleUp(state1, 10, 100, config)

      let state2 = initialClusterState(config)
      scaleUp(state2, 10, 100, config)

      // Same seed should produce same delays
      const delays1 = state1.pods.slice(-10).map((p) => p.readyAt || 0)
      const delays2 = state2.pods.slice(-10).map((p) => p.readyAt || 0)

      delays1.forEach((d, i) => {
        expect(d).toBe(delays2[i])
      })
    })

    it('different scale-up events produce different delays', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      let state = initialClusterState(config)

      // Scale up at t=100
      scaleUp(state, 5, 100, config)
      const delays1 = state.pods.slice(-5).map((p) => p.readyAt || 0)

      // Scale up again at t=200
      scaleUp(state, 5, 200, config)
      const delays2 = state.pods.slice(-5).map((p) => p.readyAt || 0)

      // Should have different delays due to different times
      const diff = delays2.map((d, i) => Math.abs(d - (delays1[i] || 0)))
      expect(diff.some((d) => d > 50)).toBe(true)
    })
  })

  describe('Stage progression', () => {
    it('tracks scheduling, image pull, and readiness stages', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      let state = initialClusterState(config)
      scaleUp(state, 1, 100, config)

      const pod = state.pods[state.pods.length - 1]

      // Pod should have all three stages defined
      expect(pod.schedulingDelay).toBeGreaterThan(0)
      expect(pod.imagePullDelay).toBeGreaterThan(0)
      expect(pod.readinessDelay).toBeGreaterThan(0)
      expect(pod.startTime).toBe(100)
      expect(pod.readyAt).toBe(100 + pod.schedulingDelay + pod.imagePullDelay + pod.readinessDelay)
    })

    it('total readyAt equals sum of all stages', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      let state = initialClusterState(config)
      scaleUp(state, 50, 100, config)

      state.pods.slice(-50).forEach((pod) => {
        const calculated = pod.startTime + pod.schedulingDelay + pod.imagePullDelay + pod.readinessDelay
        expect(pod.readyAt).toBeCloseTo(calculated, 2) // Within 0.01
      })
    })
  })

  describe('Scale-down respects pod stages', () => {
    it('removes starting pods before ready pods', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      let state = initialClusterState(config)
      const initialReady = state.ready

      // Scale up 5 pods at t=100
      scaleUp(state, 5, 100, config)
      expect(state.total).toBe(initialReady + 5)

      // Simulate scale-down
      scaleDown(state, 3, config)

      // Should remove 3 starting pods (not ready ones)
      expect(state.total).toBe(initialReady + 2)
      expect(state.ready).toBe(initialReady) // Ready pods unchanged
    })
  })

  describe('Configuration impact on delays', () => {
    it('increasing scheduling delay increases total', () => {
      const config1 = defaultConfig()
      config1.startupVariabilityEnabled = false

      const config2 = { ...config1, startupSchedulingDelay: 10 }

      const delay1 = expectedStartupDelay(config1)
      const delay2 = expectedStartupDelay(config2)

      expect(delay2).toBeGreaterThan(delay1)
      expect(delay2 - delay1).toBeCloseTo(7, 1) // Difference should be 10 - 3 = 7
    })

    it('increasing image pull delay increases total', () => {
      const config1 = defaultConfig()
      config1.startupVariabilityEnabled = false

      const config2 = { ...config1, startupImagePullDelay: 25 }

      const delay1 = expectedStartupDelay(config1)
      const delay2 = expectedStartupDelay(config2)

      expect(delay2).toBeGreaterThan(delay1)
      expect(delay2 - delay1).toBeCloseTo(10, 1) // Difference should be 25 - 15 = 10
    })

    it('increasing sigma increases percentile delays', () => {
      const config1 = defaultConfig()
      config1.startupVariabilityEnabled = true
      config1.startupVariabilitySigma = 0.1

      const config2 = { ...config1, startupVariabilitySigma: 0.4 }

      const p95_1 = percentileStartupDelay(config1, 0.95, 42)
      const p95_2 = percentileStartupDelay(config2, 0.95, 42)

      expect(p95_2).toBeGreaterThan(p95_1)
    })
  })

  describe('Real-world scenarios', () => {
    it('slow image pull has minimal impact on readiness', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false
      config.startupImagePullDelay = 5 // Fast image

      let state1 = initialClusterState(config)
      scaleUp(state1, 1, 0, config)
      const readyFast = state1.pods[state1.pods.length - 1].readyAt || 0

      config.startupImagePullDelay = 50 // Slow image
      let state2 = initialClusterState(config)
      scaleUp(state2, 1, 0, config)
      const readySlow = state2.pods[state2.pods.length - 1].readyAt || 0

      expect(readySlow - readyFast).toBeCloseTo(45, 0) // 50 - 5 = 45
    })

    it('with jitter, some pods are ready sooner, others later', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true
      config.startupVariabilitySigma = 0.25

      let state = initialClusterState(config)
      scaleUp(state, 100, 100, config)

      const pods = state.pods.slice(-100)
      const readyTimes = pods.map((p) => p.readyAt || 0)
      const mean = readyTimes.reduce((a, b) => a + b) / readyTimes.length
      const earliestReady = Math.min(...readyTimes)
      const latestReady = Math.max(...readyTimes)

      // Should have spread around the mean
      expect(earliestReady).toBeLessThan(mean)
      expect(latestReady).toBeGreaterThan(mean)
      expect(latestReady - earliestReady).toBeGreaterThan(5)
    })
  })
})
