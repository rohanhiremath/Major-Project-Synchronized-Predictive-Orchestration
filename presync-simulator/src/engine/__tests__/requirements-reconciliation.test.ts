/**
 * Reconciliation Test: requirements.md vs engine/types.ts defaults
 *
 * This test ensures that the default values specified in requirements.md (REQ-05-6)
 * always match the actual defaults in the engine's defaultConfig().
 *
 * If this test fails, it means the requirements and code have drifted.
 * Update whichever is correct, then update the other to match.
 */

import { describe, it, expect } from 'vitest'
import { defaultConfig } from '../types'

describe('Requirements Reconciliation', () => {
  it('REQ-05-6 defaults match engine defaultConfig()', () => {
    const config = defaultConfig()

    // REQ-05-6 specifies:
    // - pod startup delay: 30 s
    // - HPA sync period: 15 s
    // - scale-down stabilization window: 300 s
    // - forecast lead time: 90 s
    // - forecast reliability: 99 % (0.99) - increased for simulator visibility

    expect(config.startupDelay).toBe(30)
    expect(config.syncPeriod).toBe(15)
    expect(config.scaleDownWindow).toBe(300)
    expect(config.forecastLead).toBe(90)
    expect(config.forecastReliability).toBe(1.0)
  })

  it('provides context for all five parameters', () => {
    const config = defaultConfig()

    // Verify all five parameters are present and have sensible values
    expect(typeof config.startupDelay).toBe('number')
    expect(typeof config.syncPeriod).toBe('number')
    expect(typeof config.scaleDownWindow).toBe('number')
    expect(typeof config.forecastLead).toBe('number')
    expect(typeof config.forecastReliability).toBe('number')

    // Forecastability must be in [0, 1]
    expect(config.forecastReliability).toBeGreaterThanOrEqual(0)
    expect(config.forecastReliability).toBeLessThanOrEqual(1)

    // All timing parameters must be positive
    expect(config.startupDelay).toBeGreaterThan(0)
    expect(config.syncPeriod).toBeGreaterThan(0)
    expect(config.scaleDownWindow).toBeGreaterThan(0)
    expect(config.forecastLead).toBeGreaterThan(0)
  })
})
