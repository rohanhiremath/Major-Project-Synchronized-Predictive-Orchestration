/**
 * Tests for unpredictable scenario generation (AR(1) + Pareto spikes).
 */

import { describe, it, expect } from 'vitest'
import { generateTraffic } from '../generators'
import { defaultConfig } from '../../types'
import { getScenarioMetadata, listScenarios } from '../types'

describe('Unpredictable Scenario', () => {
  describe('AR(1) + Pareto traffic generation', () => {
    it('generates traffic array of correct length', () => {
      const config = defaultConfig()
      const traffic = generateTraffic('unpredictable', 200, 0, config.durationSec, 42)

      expect(traffic).toHaveLength(config.durationSec)
    })

    it('all values are non-negative', () => {
      const config = defaultConfig()
      const traffic = generateTraffic('unpredictable', 200, 0, config.durationSec, 42)

      expect(traffic.every((v) => v >= 0)).toBe(true)
    })

    it('produces different sequences for different seeds', () => {
      const config = defaultConfig()
      const traffic1 = generateTraffic('unpredictable', 200, 0, config.durationSec, 1)
      const traffic2 = generateTraffic('unpredictable', 200, 0, config.durationSec, 2)

      // Sequences should differ significantly
      const diff = traffic1.filter((v, i) => v !== traffic2[i]).length
      expect(diff).toBeGreaterThan(config.durationSec * 0.5) // At least 50% different
    })

    it('produces same sequence for same seed (deterministic)', () => {
      const config = defaultConfig()
      const seed = 12345
      const traffic1 = generateTraffic('unpredictable', 200, 0, config.durationSec, seed)
      const traffic2 = generateTraffic('unpredictable', 200, 0, config.durationSec, seed)

      expect(traffic1).toEqual(traffic2)
    })

    it('contains baseline and spike activity', () => {
      const config = defaultConfig()
      const traffic = generateTraffic('unpredictable', 200, 0, config.durationSec, 999)

      const min = Math.min(...traffic)
      const max = Math.max(...traffic)
      const mean = traffic.reduce((a, b) => a + b) / traffic.length

      // Should have both low and high values, with variance
      expect(min).toBeLessThan(mean)
      expect(max).toBeGreaterThan(mean)
      // Max should be significantly higher (spikes)
      expect(max).toBeGreaterThan(mean * 1.5)
    })

    it('respects baseline RPS scaling', () => {
      const config = defaultConfig()
      const baseline1 = 100
      const baseline2 = 200

      const traffic1 = generateTraffic('unpredictable', baseline1, 0, config.durationSec, 777)
      const traffic2 = generateTraffic('unpredictable', baseline2, 0, config.durationSec, 777)

      const mean1 = traffic1.reduce((a, b) => a + b) / traffic1.length
      const mean2 = traffic2.reduce((a, b) => a + b) / traffic2.length

      // Mean should scale roughly proportionally
      const ratio = mean2 / mean1
      expect(ratio).toBeGreaterThan(1.5) // Should be at least 1.5x (aiming for 2x)
      expect(ratio).toBeLessThan(2.5) // But not too much variance
    })

    it('has autocorrelated values (AR(1) property)', () => {
      const config = defaultConfig()
      const traffic = generateTraffic('unpredictable', 200, 0, config.durationSec, 555)

      // Compute lag-1 autocorrelation
      let sum = 0
      let count = 0
      for (let i = 1; i < traffic.length; i++) {
        sum += traffic[i] * traffic[i - 1]
        count++
      }
      const mean = traffic.reduce((a, b) => a + b) / traffic.length
      const var_sum = traffic.reduce((a, b) => a + (b - mean) ** 2) / traffic.length

      const autocov = sum / count - mean * mean
      const autocorr = autocov / var_sum

      // AR(1) with phi=0.9 should have strong positive autocorrelation
      expect(autocorr).toBeGreaterThan(0.6)
      expect(autocorr).toBeLessThan(1.0)
    })

    it('contains occasional spikes (Pareto jumps)', () => {
      const traffic = generateTraffic('unpredictable', 200, 0, 900, 888)

      // Find "spikes" = values significantly above rolling mean
      const windowSize = 50
      let spikeCount = 0

      for (let i = windowSize; i < traffic.length - windowSize; i++) {
        const windowMean = traffic
          .slice(i - windowSize, i + windowSize)
          .reduce((a, b) => a + b) / (2 * windowSize)

        // A spike is 2x above local mean
        if (traffic[i] > windowMean * 2) {
          spikeCount++
        }
      }

      // Should have some spikes (Poisson rate ~ 1 per 450s, so 2-3 expected in 900s)
      expect(spikeCount).toBeGreaterThan(0)
    })

    it('capped at 6x baseline', () => {
      const config = defaultConfig()
      const baseline = 100
      const traffic = generateTraffic('unpredictable', baseline, 0, config.durationSec, 1000)

      const max = Math.max(...traffic)
      expect(max).toBeLessThanOrEqual(baseline * 6.1) // Allow small floating point tolerance
    })

    it('maintains minimum floor at 50% of baseline', () => {
      const baseline = 100
      const traffic = generateTraffic('unpredictable', baseline, 0, 900, 2000)

      const min = Math.min(...traffic)
      expect(min).toBeGreaterThanOrEqual(baseline * 0.5 * 0.99) // Allow small tolerance
    })

    it('works with different durations', () => {
      const short = generateTraffic('unpredictable', 200, 0, 60, 42)
      const medium = generateTraffic('unpredictable', 200, 0, 300, 42)
      const long = generateTraffic('unpredictable', 200, 0, 1800, 42)

      expect(short).toHaveLength(60)
      expect(medium).toHaveLength(300)
      expect(long).toHaveLength(1800)

      // All should be non-negative
      expect(short.every((v) => v >= 0)).toBe(true)
      expect(medium.every((v) => v >= 0)).toBe(true)
      expect(long.every((v) => v >= 0)).toBe(true)
    })
  })

  describe('Integration with simulation', () => {
    it('unpredictable is listed as valid scenario', () => {
      const scenarios = listScenarios()
      expect(scenarios).toContain('unpredictable')
    })

    it('has scenario metadata', () => {
      const metadata = getScenarioMetadata('unpredictable')

      expect(metadata).toBeDefined()
      expect(metadata.id).toBe('unpredictable')
      expect(metadata.title).toBeDefined()
      expect(metadata.description).toBeDefined()
      expect(metadata.realWorldExample).toBeDefined()
    })
  })
})
