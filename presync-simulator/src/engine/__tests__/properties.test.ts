/**
 * Property-based tests using fast-check
 * Verifies invariants that should always hold for the simulation engine
 */

import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { runSimulation, defaultConfig, ReactiveHPA } from '../index'

describe('Engine Property-Based Tests', () => {
  /**
   * Property: Replica count should never be negative
   */
  it('replica count is never negative across any timeline', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 10, max: 150 }),
        (seed, durationSec) => {
          const config = defaultConfig()
          config.durationSec = Math.min(durationSec, 300)
          config.trafficNoise = 0.03

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          result.timeline.forEach((row) => {
            expect(row.ready).toBeGreaterThanOrEqual(0)
            expect(row.starting).toBeGreaterThanOrEqual(0)
            expect(row.total).toBeGreaterThanOrEqual(0)
          })
        },
      ),
      { numRuns: 50 },
    )
  })

  /**
   * Property: Replica count should never exceed max replicas
   */
  it('replica count never exceeds max replicas', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 20, max: 100 }),
        (seed, maxReplicas) => {
          const config = defaultConfig()
          config.maxReplicas = maxReplicas
          config.durationSec = 100
          config.trafficNoise = 0.03

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          result.timeline.forEach((row) => {
            expect(row.total).toBeLessThanOrEqual(maxReplicas)
          })
        },
      ),
      { numRuns: 50 },
    )
  })

  /**
   * Property: Determinism — same seed produces identical timeline
   */
  it('same seed always produces identical timeline', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1000, max: 999999 }), (seed) => {
        const config = defaultConfig()
        config.durationSec = 100
        config.trafficNoise = 0

        const result1 = runSimulation('spike', new ReactiveHPA(), config, seed)
        const result2 = runSimulation('spike', new ReactiveHPA(), config, seed)

        expect(result1.timeline.length).toBe(result2.timeline.length)

        result1.timeline.forEach((row, idx) => {
          const row2 = result2.timeline[idx]
          expect(row.t).toBe(row2.t)
          expect(row.ready).toBe(row2.ready)
          expect(row.starting).toBe(row2.starting)
          expect(row.traffic).toBe(row2.traffic)
          expect(row.capacity).toBe(row2.capacity)
          expect(row.responseTime).toBeCloseTo(row2.responseTime, 1)
          expect(row.violation).toBe(row2.violation)
        })
      }),
      { numRuns: 50 },
    )
  })

  /**
   * Property: Different seeds produce different timelines
   */
  it('different seeds produce different timelines', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 1000, max: 999999 }),
        (seed1, seed2) => {
          fc.pre(seed1 !== seed2)

          const config = defaultConfig()
          config.durationSec = 100
          config.trafficNoise = 0.05

          const result1 = runSimulation('spike', new ReactiveHPA(), config, seed1)
          const result2 = runSimulation('spike', new ReactiveHPA(), config, seed2)

          let hasNonMatchingRow = false
          for (let i = 0; i < result1.timeline.length; i++) {
            const row1 = result1.timeline[i]
            const row2 = result2.timeline[i]
            if (
              row1.ready !== row2.ready ||
              row1.traffic !== row2.traffic ||
              row1.responseTime !== row2.responseTime
            ) {
              hasNonMatchingRow = true
              break
            }
          }

          expect(hasNonMatchingRow).toBe(true)
        },
      ),
      { numRuns: 30 },
    )
  })

  /**
   * Property: Response time <= maxResponseMs
   */
  it('response time never exceeds max response time', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 1000, max: 10000 }),
        (seed, maxResponseMs) => {
          const config = defaultConfig()
          config.maxResponseMs = maxResponseMs
          config.durationSec = 100

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          result.timeline.forEach((row) => {
            expect(row.responseTime).toBeLessThanOrEqual(maxResponseMs + 1)
          })
        },
      ),
      { numRuns: 20 },
    )
  })

  /**
   * Property: minReplicas <= total <= maxReplicas (bounds invariant)
   */
  it('replica count is bounded between min and max', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        (seed) => {
          const config = defaultConfig()
          config.durationSec = 100

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          result.timeline.forEach((row) => {
            expect(row.total).toBeGreaterThanOrEqual(config.minReplicas)
            expect(row.total).toBeLessThanOrEqual(config.maxReplicas)
          })
        },
      ),
      { numRuns: 50 },
    )
  })

  /**
   * Property: Metrics are always non-negative
   */
  it('all timeline rows have non-negative values', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1000, max: 999999 }), (seed) => {
        const config = defaultConfig()
        config.durationSec = 100

        const result = runSimulation('spike', new ReactiveHPA(), config, seed)

        result.timeline.forEach((row) => {
          expect(row.t).toBeGreaterThanOrEqual(0)
          expect(row.traffic).toBeGreaterThanOrEqual(0)
          expect(row.ready).toBeGreaterThanOrEqual(0)
          expect(row.starting).toBeGreaterThanOrEqual(0)
          expect(row.total).toBeGreaterThanOrEqual(0)
          expect(row.capacity).toBeGreaterThanOrEqual(0)
          expect(row.utilization).toBeGreaterThanOrEqual(0)
          expect(row.served).toBeGreaterThanOrEqual(0)
          expect(row.backlog).toBeGreaterThanOrEqual(0)
          expect(row.dropped).toBeGreaterThanOrEqual(0)
          expect(row.responseTime).toBeGreaterThanOrEqual(0)
          expect(row.slowRequests).toBeGreaterThanOrEqual(0)
        })
      }),
      { numRuns: 30 },
    )
  })

  /**
   * Property: Response time <= maxResponseMs
   */
  it('response time never exceeds max response time', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 1000, max: 10000 }),
        (seed, maxResponseMs) => {
          const config = defaultConfig()
          config.maxResponseMs = maxResponseMs
          config.durationSec = 100

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          result.timeline.forEach((row) => {
            expect(row.responseTime).toBeLessThanOrEqual(maxResponseMs + 1)
          })
        },
      ),
      { numRuns: 30 },
    )
  })

  /**
   * Property: Scenario duration matches config
   */
  it('timeline length matches duration config', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 999999 }),
        fc.integer({ min: 30, max: 200 }),
        (seed, durationSec) => {
          const config = defaultConfig()
          config.durationSec = durationSec

          const result = runSimulation('spike', new ReactiveHPA(), config, seed)

          expect(result.timeline.length).toBe(durationSec)
          expect(result.timeline[result.timeline.length - 1].t).toBe(durationSec - 1)
        },
      ),
      { numRuns: 30 },
    )
  })

  /**
   * Property: Total = ready + starting
   */
  it('total pods equals ready plus starting pods', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1000, max: 999999 }), (seed) => {
        const config = defaultConfig()
        config.durationSec = 100

        const result = runSimulation('spike', new ReactiveHPA(), config, seed)

        result.timeline.forEach((row) => {
          expect(row.total).toBe(row.ready + row.starting)
        })
      }),
      { numRuns: 50 },
    )
  })
})
