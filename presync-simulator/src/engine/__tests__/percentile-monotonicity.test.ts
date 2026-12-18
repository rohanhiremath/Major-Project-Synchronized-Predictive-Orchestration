/**
 * Monotonicity Test: Response Time Percentiles
 *
 * Property: Higher utilization (rho) never lowers any percentile.
 * 
 * This ensures that the response time model is monotonic:
 * if we increase load (keep capacity constant but increase traffic),
 * all percentiles (p50, p95, p99) must increase or stay the same,
 * never decrease.
 *
 * Uses fast-check for property-based testing.
 */

import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { computeResponseTimePercentiles } from '../cluster'
import { defaultConfig } from '../types'

describe('Response Time Percentile Monotonicity', () => {
  it('p50, p95, p99 are monotonic in traffic (rho increases)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (traffic1, traffic2, capacity, backlog) => {
          const config = defaultConfig()

          // Ensure traffic1 < traffic2 (traffic2 is higher load)
          const lowerTraffic = Math.min(traffic1, traffic2)
          const higherTraffic = Math.max(traffic1, traffic2)

          // Compute percentiles at both traffic levels
          const lowLoadPercentiles = computeResponseTimePercentiles(
            lowerTraffic,
            capacity,
            backlog,
            config,
          )
          const highLoadPercentiles = computeResponseTimePercentiles(
            higherTraffic,
            capacity,
            backlog,
            config,
          )

          // Property: p50(highTraffic) >= p50(lowTraffic)
          expect(highLoadPercentiles.p50).toBeGreaterThanOrEqual(lowLoadPercentiles.p50)

          // Property: p95(highTraffic) >= p95(lowTraffic)
          expect(highLoadPercentiles.p95).toBeGreaterThanOrEqual(lowLoadPercentiles.p95)

          // Property: p99(highTraffic) >= p99(lowTraffic)
          expect(highLoadPercentiles.p99).toBeGreaterThanOrEqual(lowLoadPercentiles.p99)
        },
      ),
    )
  })

  it('p50, p95, p99 are monotonic in backlog', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 0, max: 500 }),
        (traffic, capacity, backlog1, backlog2) => {
          const config = defaultConfig()

          // Ensure backlog1 <= backlog2
          const lowerBacklog = Math.min(backlog1, backlog2)
          const higherBacklog = Math.max(backlog1, backlog2)

          // Compute percentiles at both backlog levels
          const lowBacklogPercentiles = computeResponseTimePercentiles(
            traffic,
            capacity,
            lowerBacklog,
            config,
          )
          const highBacklogPercentiles = computeResponseTimePercentiles(
            traffic,
            capacity,
            higherBacklog,
            config,
          )

          // Property: higher backlog → higher response times
          expect(highBacklogPercentiles.p50).toBeGreaterThanOrEqual(lowBacklogPercentiles.p50)
          expect(highBacklogPercentiles.p95).toBeGreaterThanOrEqual(lowBacklogPercentiles.p95)
          expect(highBacklogPercentiles.p99).toBeGreaterThanOrEqual(lowBacklogPercentiles.p99)
        },
      ),
    )
  })

  it('percentile ordering: p50 <= p95 <= p99 always holds', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (traffic, capacity, backlog) => {
          const config = defaultConfig()
          const percentiles = computeResponseTimePercentiles(traffic, capacity, backlog, config)

          // Property: percentiles are in correct order
          expect(percentiles.p50).toBeLessThanOrEqual(percentiles.p95)
          expect(percentiles.p95).toBeLessThanOrEqual(percentiles.p99)
          expect(percentiles.p50).toBeLessThanOrEqual(percentiles.p99)
        },
      ),
    )
  })

  it('all percentiles respect W_max cap', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (traffic, capacity, backlog) => {
          const config = defaultConfig()
          const percentiles = computeResponseTimePercentiles(traffic, capacity, backlog, config)

          // Property: no percentile exceeds maxResponseMs
          expect(percentiles.p50).toBeLessThanOrEqual(config.maxResponseMs)
          expect(percentiles.p95).toBeLessThanOrEqual(config.maxResponseMs)
          expect(percentiles.p99).toBeLessThanOrEqual(config.maxResponseMs)
        },
      ),
    )
  })

  it('percentiles are non-negative', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 500 }),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 0, max: 500 }),
        (traffic, capacity, backlog) => {
          const config = defaultConfig()
          const percentiles = computeResponseTimePercentiles(traffic, capacity, backlog, config)

          // Property: all percentiles are non-negative
          expect(percentiles.p50).toBeGreaterThanOrEqual(0)
          expect(percentiles.p95).toBeGreaterThanOrEqual(0)
          expect(percentiles.p99).toBeGreaterThanOrEqual(0)
        },
      ),
    )
  })
})
