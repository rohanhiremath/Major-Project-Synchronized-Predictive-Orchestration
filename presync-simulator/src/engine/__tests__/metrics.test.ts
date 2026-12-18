/**
 * Tests for metrics computation and comparison.
 * Section 7 of the engine design.
 *
 * Key test cases:
 * 1. Summary wording for better, worse, and tied cases
 * 2. Metrics computation correctness
 * 3. Delta computation (never fabricated)
 * 4. Honest trade-offs (cost vs performance)
 */

import { describe, it, expect } from 'vitest'
import {
  computeClusterMetrics,
  compareMetrics,
  generateSummary,
  createVerdictCard,
  type ClusterMetrics,
  type TimelineRow,
} from '../metrics'
import { defaultConfig } from '../types'

/**
 * Helper to create a minimal timeline row.
 */
function timelineRow(overrides: Partial<TimelineRow> = {}): TimelineRow {
  return {
    t: 0,
    traffic: 200,
    ready: 4,
    starting: 0,
    total: 4,
    capacity: 400,
    utilization: 0.5,
    served: 200,
    backlog: 0,
    dropped: 0,
    responseTime: 100,
    responseTimePercentiles: {
      p50: 60,
      p95: 100,
      p99: 150,
    },
    violation: false,
    slowRequests: 0,
    desired: 4,
    policyLabel: 'reactive',
    ...overrides,
  }
}

describe('Metrics Computation', () => {
  describe('SLA violations (slow seconds)', () => {
    it('counts seconds where response time exceeds SLA', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ t: 0, responseTimePercentiles: { p50: 240, p95: 400, p99: 600 }, violation: false }), // ok
        timelineRow({ t: 1, responseTimePercentiles: { p50: 360, p95: 600, p99: 900 }, violation: true }), // violation
        timelineRow({ t: 2, responseTimePercentiles: { p50: 360, p95: 600, p99: 900 }, violation: true }), // violation
        timelineRow({ t: 3, responseTimePercentiles: { p50: 180, p95: 300, p99: 450 }, violation: false }), // ok
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.slowSeconds).toBe(2)
    })

    it('returns 0 for no violations', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ violation: false }),
        timelineRow({ violation: false }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.slowSeconds).toBe(0)
    })

    it('counts all violations in a timeline', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = Array(10)
        .fill(null)
        .map((_, i) => timelineRow({ t: i, violation: i < 7 })) // 7 violations

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.slowSeconds).toBe(7)
    })
  })

  describe('Response time metrics', () => {
    it('computes peak response time', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ responseTimePercentiles: { p50: 60, p95: 100, p99: 150 } }),
        timelineRow({ responseTimePercentiles: { p50: 300, p95: 500, p99: 750 } }),
        timelineRow({ responseTimePercentiles: { p50: 120, p95: 200, p99: 300 } }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.peakResponseMs).toBe(500)
    })

    it('computes average response time', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ responseTimePercentiles: { p50: 60, p95: 100, p99: 150 } }),
        timelineRow({ responseTimePercentiles: { p50: 120, p95: 200, p99: 300 } }),
        timelineRow({ responseTimePercentiles: { p50: 180, p95: 300, p99: 450 } }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.averageResponseMs).toBe(200) // (100 + 200 + 300) / 3
    })
  })

  describe('Pod-seconds (cost)', () => {
    it('sums total pods per second', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ total: 4 }),
        timelineRow({ total: 8 }),
        timelineRow({ total: 6 }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.podSeconds).toBe(18)
    })

    it('scales with longer timelines', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = Array(100)
        .fill(null)
        .map((_, i) => timelineRow({ t: i, total: 10 }))

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.podSeconds).toBe(1000)
    })
  })

  describe('Over-provisioned pod-seconds', () => {
    it('computes excess pods beyond 90% utilization needs', () => {
      const config = defaultConfig()
      config.podCapacityRps = 100

      // Traffic 200 RPS needs ceil(200 / (100 * 0.9)) = ceil(2.22) = 3 pods
      // If we have 5, over-provisioning = 5 - 3 = 2
      const timeline: TimelineRow[] = [
        timelineRow({ traffic: 200, total: 5, capacity: 500 }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.overProvisionedSeconds).toBe(2)
    })

    it('returns 0 when properly provisioned', () => {
      const config = defaultConfig()
      config.podCapacityRps = 100

      // Traffic 180, need ceil(180 / 90) = 2 pods, have 2
      const timeline: TimelineRow[] = [
        timelineRow({ traffic: 180, total: 2, capacity: 200 }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.overProvisionedSeconds).toBe(0)
    })

    it('accumulates over multiple seconds', () => {
      const config = defaultConfig()
      config.podCapacityRps = 100

      const timeline: TimelineRow[] = [
        timelineRow({ traffic: 200, total: 5, capacity: 500 }), // ideal: ceil(200/90)=3, excess: 2
        timelineRow({ traffic: 100, total: 4, capacity: 400 }), // ideal: ceil(100/90)=2, excess: 2
        timelineRow({ traffic: 90, total: 2, capacity: 200 }), // ideal: ceil(90/90)=1, excess: 1
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.overProvisionedSeconds).toBe(5) // 2 + 2 + 1
    })
  })

  describe('Failed requests', () => {
    it('sums dropped requests', () => {
      const config = defaultConfig()
      const timeline: TimelineRow[] = [
        timelineRow({ dropped: 0 }),
        timelineRow({ dropped: 5 }),
        timelineRow({ dropped: 3 }),
      ]

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.failedRequests).toBe(8)
    })
  })

  describe('Time to recover', () => {
    it('finds first tick with 10 consecutive seconds of adequate capacity', () => {
      const config = defaultConfig()
      config.podCapacityRps = 100

      // Build timeline where adequate capacity starts later
      const timeline: TimelineRow[] = []
      for (let i = 0; i < 25; i++) {
        // After i=10, traffic drops so capacity is adequate
        const traffic = i < 10 ? 400 : 50
        const capacity = i < 10 ? 400 : 500 // Need >= traffic/0.9
        timeline.push(timelineRow({ t: i, traffic, capacity }))
      }

      const metrics = computeClusterMetrics(timeline, config)
      // Starting at t=10, capacity (500) >= traffic/0.9 (50/0.9 ≈ 56) for 10+ consecutive ticks
      expect(metrics.timeToRecoverSeconds).toBe(10)
    })

    it('returns null if never adequate', () => {
      const config = defaultConfig()
      config.podCapacityRps = 100

      const timeline: TimelineRow[] = Array(20)
        .fill(null)
        .map((_, i) =>
          timelineRow({
            t: i,
            traffic: 500, // Always too much
            capacity: 100, // Never enough
          }),
        )

      const metrics = computeClusterMetrics(timeline, config)
      expect(metrics.timeToRecoverSeconds).toBeNull()
    })
  })

  describe('Empty timeline', () => {
    it('returns zero metrics for empty input', () => {
      const config = defaultConfig()
      const metrics = computeClusterMetrics([], config)

      expect(metrics.slowSeconds).toBe(0)
      expect(metrics.peakResponseMs).toBe(0)
      expect(metrics.averageResponseMs).toBe(0)
      expect(metrics.podSeconds).toBe(0)
      expect(metrics.failedRequests).toBe(0)
      expect(metrics.timeToRecoverSeconds).toBeNull()
    })
  })
})

describe('Metrics Comparison', () => {
  it('computes correct deltas', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 50,
      peakResponseMs: 1000,
      peakP99Ms: 1500,
      averageResponseMs: 300,
      podSeconds: 500,
      overProvisionedSeconds: 100,
      timeToRecoverSeconds: 150,
      failedRequests: 10,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 10,
      peakResponseMs: 600,
      peakP99Ms: 900,
      averageResponseMs: 200,
      podSeconds: 550, // Costs more
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 90,
      failedRequests: 2,
    }

    const delta = compareMetrics(reactive, predictive)

    expect(delta.deltaSlowSeconds).toBe(40) // Predictive better
    expect(delta.deltaPeakResponseMs).toBe(400)
    expect(delta.deltaAverageResponseMs).toBe(100)
    expect(delta.deltaPodSeconds).toBe(50) // Predictive costs 50 more
    expect(delta.deltaOverProvisionedSeconds).toBe(50)
    expect(delta.deltaTimeToRecoverSeconds).toBe(60)
    expect(delta.deltaFailedRequests).toBe(8)
  })

  it('handles null timeToRecover', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 10,
      peakResponseMs: 500,
      peakP99Ms: 750,
      averageResponseMs: 200,
      podSeconds: 400,
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: null,
      failedRequests: 5,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 10,
      peakResponseMs: 500,
      peakP99Ms: 750,
      averageResponseMs: 200,
      podSeconds: 400,
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 100,
      failedRequests: 5,
    }

    const delta = compareMetrics(reactive, predictive)
    expect(delta.deltaTimeToRecoverSeconds).toBeNull()
  })
})

describe('Summary generation (never fabricated)', () => {
  it('generates honest summary when predictive is better', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 60,
      peakResponseMs: 1000,
      peakP99Ms: 1500,
      averageResponseMs: 400,
      podSeconds: 500,
      overProvisionedSeconds: 150,
      timeToRecoverSeconds: 180,
      failedRequests: 15,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 5,
      peakResponseMs: 600,
      peakP99Ms: 900,
      averageResponseMs: 250,
      podSeconds: 520, // Costs 20 more
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 100,
      failedRequests: 2,
    }

    const delta = compareMetrics(reactive, predictive)
    const summary = generateSummary(reactive, predictive, delta)

    // Should mention SLA improvement
    expect(summary.toLowerCase()).toContain('slowness')
    expect(summary).toContain('60')
    expect(summary).toContain('5')

    // Should mention cost trade-off
    expect(summary.toLowerCase()).toContain('cost')

    // Should mention time to recover
    expect(summary.toLowerCase()).toContain('earlier')

    // No fabricated numbers
    expect(summary).not.toContain('48%')
    expect(summary).not.toContain('3x')
  })

  it('generates honest summary when predictive is worse', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 20,
      peakResponseMs: 800,
      peakP99Ms: 1200,
      averageResponseMs: 300,
      podSeconds: 300,
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 150,
      failedRequests: 5,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 25, // Worse
      peakResponseMs: 900, // Worse
      peakP99Ms: 1350, // Worse
      averageResponseMs: 350, // Worse
      podSeconds: 400, // Costs 100 more
      overProvisionedSeconds: 100, // More over-provisioned
      timeToRecoverSeconds: 160, // Later
      failedRequests: 8,
    }

    const delta = compareMetrics(reactive, predictive)
    const summary = generateSummary(reactive, predictive, delta)

    // Should mention that Reactive was better
    expect(summary.toLowerCase()).toContain('reactive')

    // No invented advantages
    expect(summary).not.toContain('Predictive reduced')
  })

  it('generates tied summary when metrics are equal', () => {
    const metrics: ClusterMetrics = {
      slowSeconds: 30,
      peakResponseMs: 800,
      peakP99Ms: 1200,
      averageResponseMs: 300,
      podSeconds: 350,
      overProvisionedSeconds: 60,
      timeToRecoverSeconds: 120,
      failedRequests: 5,
    }

    const delta = compareMetrics(metrics, metrics)
    const summary = generateSummary(metrics, metrics, delta)

    // When all metrics are equal, should mention that both behaved the same
    expect(summary.toLowerCase()).toContain('both')
  })

  it('handles all zero metrics honestly', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 0,
      peakResponseMs: 100,
      peakP99Ms: 150,
      averageResponseMs: 100,
      podSeconds: 100,
      overProvisionedSeconds: 0,
      timeToRecoverSeconds: 0,
      failedRequests: 0,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 0,
      peakResponseMs: 100,
      peakP99Ms: 150,
      averageResponseMs: 100,
      podSeconds: 100,
      overProvisionedSeconds: 0,
      timeToRecoverSeconds: 0,
      failedRequests: 0,
    }

    const delta = compareMetrics(reactive, predictive)
    const summary = generateSummary(reactive, predictive, delta)

    expect(summary).toContain('stayed within the SLA')
  })

  it('mentions cost even for small differences', () => {
    const reactive: ClusterMetrics = {
      slowSeconds: 10,
      peakResponseMs: 500,
      peakP99Ms: 750,
      averageResponseMs: 200,
      podSeconds: 1000,
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 100,
      failedRequests: 2,
    }

    const predictive: ClusterMetrics = {
      slowSeconds: 10,
      peakResponseMs: 500,
      peakP99Ms: 750,
      averageResponseMs: 200,
      podSeconds: 1001, // Only 1 more pod-second (0.1%)
      overProvisionedSeconds: 50,
      timeToRecoverSeconds: 100,
      failedRequests: 2,
    }

    const delta = compareMetrics(reactive, predictive)
    const summary = generateSummary(reactive, predictive, delta)

    // With identical perf but different cost, should mention it
    expect(summary).toContain('cost')
  })
})

describe('Verdict cards', () => {
  it('creates a verdict card with key metrics', () => {
    const metrics: ClusterMetrics = {
      slowSeconds: 42,
      peakResponseMs: 1200,
      peakP99Ms: 1800,
      averageResponseMs: 450,
      podSeconds: 500,
      overProvisionedSeconds: 80,
      timeToRecoverSeconds: 120,
      failedRequests: 10,
    }

    const card = createVerdictCard('Reactive', metrics)

    expect(card.title).toBe('Reactive')
    expect(card.slowSeconds).toBe(42)
    expect(card.peakResponseMs).toBe(1200)
    expect(card.podSeconds).toBe(500)
    expect(card.failedRequests).toBe(10)
    expect(card.timeToRecoverSeconds).toBe(120)
  })
})
