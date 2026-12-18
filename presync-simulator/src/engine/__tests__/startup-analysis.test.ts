/**
 * Tests for startup delay analysis.
 */

import { describe, it, expect } from 'vitest'
import {
  expectedStartupDelay,
  percentileStartupDelay,
  checkForecastLeadSufficiency,
  minimumForecastLead,
} from '../startup-analysis'
import { defaultConfig } from '../types'

describe('Startup Analysis', () => {
  describe('Expected startup delay', () => {
    it('returns sum of three stages when variability disabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      const expected = expectedStartupDelay(config)
      const sum =
        config.startupSchedulingDelay +
        config.startupImagePullDelay +
        config.startupReadinessDelay

      expect(expected).toBeCloseTo(sum, 1)
    })

    it('returns 30s by default (3 + 15 + 12)', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      const expected = expectedStartupDelay(config)
      expect(expected).toBeCloseTo(30, 0)
    })

    it('accounts for lognormal mean when variability enabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true
      config.startupVariabilitySigma = 0.25

      const expected = expectedStartupDelay(config)
      const baseDelay = 3 + 15 + 12
      const lognormalMean = Math.exp((0.25 * 0.25) / 2) // ≈ 1.0314

      expect(expected).toBeCloseTo(baseDelay * lognormalMean, 1)
    })

    it('increases with larger sigma', () => {
      const config1 = defaultConfig()
      config1.startupVariabilityEnabled = true
      config1.startupVariabilitySigma = 0.1

      const config2 = defaultConfig()
      config2.startupVariabilityEnabled = true
      config2.startupVariabilitySigma = 0.5

      const expected1 = expectedStartupDelay(config1)
      const expected2 = expectedStartupDelay(config2)

      expect(expected2).toBeGreaterThan(expected1)
    })
  })

  describe('Percentile startup delay', () => {
    it('returns base delay when variability disabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      const p50 = percentileStartupDelay(config, 0.5)
      const p95 = percentileStartupDelay(config, 0.95)

      expect(p50).toBeCloseTo(30, 0)
      expect(p95).toBeCloseTo(30, 0)
    })

    it('increases with percentile', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p50 = percentileStartupDelay(config, 0.5, 42)
      const p95 = percentileStartupDelay(config, 0.95, 42)
      const p99 = percentileStartupDelay(config, 0.99, 42)

      expect(p50).toBeLessThan(p95)
      expect(p95).toBeLessThan(p99)
    })

    it('95th percentile is higher than mean', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const mean = expectedStartupDelay(config)
      const p95 = percentileStartupDelay(config, 0.95, 42)

      expect(p95).toBeGreaterThan(mean)
    })

    it('is deterministic (same seed produces same result)', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p95a = percentileStartupDelay(config, 0.95, 123)
      const p95b = percentileStartupDelay(config, 0.95, 123)

      expect(p95a).toBe(p95b)
    })

    it('varies with different seeds', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p95a = percentileStartupDelay(config, 0.95, 1)
      const p95b = percentileStartupDelay(config, 0.95, 2)

      // Different seeds should produce different results
      expect(Math.abs(p95a - p95b)).toBeGreaterThan(0.01)
    })

    it('increases with more samples (converges)', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p95_1k = percentileStartupDelay(config, 0.95, 42, 1000)
      const p95_10k = percentileStartupDelay(config, 0.95, 42, 10000)
      const p95_100k = percentileStartupDelay(config, 0.95, 42, 100000)

      // Should converge (10k and 100k should be very close)
      expect(Math.abs(p95_10k - p95_100k)).toBeLessThan(Math.abs(p95_1k - p95_10k))
    })
  })

  describe('Forecast lead sufficiency', () => {
    it('flags as insufficient when lead < required', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false
      config.forecastLead = 20 // Less than 30s base delay

      const result = checkForecastLeadSufficiency(config)

      expect(result.isInsufficient).toBe(true)
      expect(result.margin).toBeLessThan(0)
    })

    it('flags as sufficient when lead >= required', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false
      config.forecastLead = 30 // Equal to base delay

      const result = checkForecastLeadSufficiency(config)

      expect(result.isInsufficient).toBe(false)
      expect(result.margin).toBeGreaterThanOrEqual(0)
    })

    it('computes correct margin', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false
      config.forecastLead = 50

      const result = checkForecastLeadSufficiency(config)

      expect(result.margin).toBeCloseTo(50 - 30, 0)
    })

    it('uses 95th percentile when variability enabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const result = checkForecastLeadSufficiency(config)
      const p95 = percentileStartupDelay(config, 0.95, 42)

      expect(result.recommendedLead).toBeCloseTo(p95, 0.1)
    })
  })

  describe('Minimum forecast lead recommendation', () => {
    it('returns expected delay when variability disabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = false

      const minLead = minimumForecastLead(config)
      expect(minLead).toBeCloseTo(30, 0)
    })

    it('returns 95th percentile by default when variability enabled', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const minLead = minimumForecastLead(config)
      const p95 = percentileStartupDelay(config, 0.95)

      expect(minLead).toBeCloseTo(p95, 0.1)
    })

    it('returns higher percentile when requested', () => {
      const config = defaultConfig()
      config.startupVariabilityEnabled = true

      const p95 = minimumForecastLead(config, 0.95)
      const p99 = minimumForecastLead(config, 0.99)

      expect(p99).toBeGreaterThan(p95)
    })
  })
})
