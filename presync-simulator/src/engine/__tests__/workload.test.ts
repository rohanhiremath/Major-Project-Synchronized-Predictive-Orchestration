import { describe, it, expect } from 'vitest'
import { trafficBase, generateTraffic } from '../workload'
import { defaultConfig } from '../types'

describe('Workload generation', () => {
  describe('trafficBase', () => {
    it('returns 1.0 for steady scenario', () => {
      for (let t = 0; t < 900; t++) {
        expect(trafficBase('steady', t, 900)).toBe(1)
      }
    })

    it('spike scenario has expected shape', () => {
      const spike = Array.from({ length: 900 }, (_, t) => trafficBase('spike', t, 900))

      // Spike starts at t=150
      expect(spike[149]).toBeLessThan(spike[160])
      // Peak around t=160 (150 + 10 rise)
      const peak = Math.max(...spike.slice(160, 180))
      expect(peak).toBeCloseTo(5, 1)
      // Falls back close to 1 by t=300 (150 + 10 + 120 + 20 = 300)
      expect(spike[300]).toBeLessThan(1.2)
    })

    it('ramp scenario has expected shape', () => {
      const ramp = Array.from({ length: 900 }, (_, t) => trafficBase('ramp', t, 900))

      // Starts at t=150, gradually rises over 300 seconds
      expect(ramp[149]).toBeLessThan(ramp[300])
      expect(ramp[300]).toBeLessThan(ramp[449])
      // Peaks around t=450
      const peak = Math.max(...ramp.slice(400, 500))
      expect(peak).toBeCloseTo(4, 1)
    })

    it('wave scenario oscillates', () => {
      const wave = Array.from({ length: 900 }, (_, t) => trafficBase('wave', t, 900))

      // Should oscillate around 2.5
      const mean = wave.reduce((a, b) => a + b) / wave.length
      expect(mean).toBeCloseTo(2.5, 0)

      // Min and max should be roughly at 1 and 4
      expect(Math.min(...wave)).toBeCloseTo(1, 0)
      expect(Math.max(...wave)).toBeCloseTo(4, 0)
    })

    it('double-spike has two peaks', () => {
      const double = Array.from({ length: 900 }, (_, t) => trafficBase('double-spike', t, 900))

      // First peak around t=130
      const peak1Idx = double.slice(100, 180).indexOf(Math.max(...double.slice(100, 180))) + 100
      expect(peak1Idx).toBeGreaterThan(100)
      expect(peak1Idx).toBeLessThan(170)

      // Second peak around t=430
      const peak2Idx = double.slice(400, 500).indexOf(Math.max(...double.slice(400, 500))) + 400
      expect(peak2Idx).toBeGreaterThan(400)
      expect(peak2Idx).toBeLessThan(500)
    })
  })

  describe('generateTraffic', () => {
    it('produces deterministic traffic with same seed', () => {
      const config = defaultConfig()
      config.trafficNoise = 0 // No noise for determinism check
      const seed = 42

      const traffic1 = generateTraffic('spike', config, seed)
      const traffic2 = generateTraffic('spike', config, seed)

      expect(traffic1.length).toBe(config.durationSec)
      expect(traffic2.length).toBe(config.durationSec)

      for (let i = 0; i < traffic1.length; i++) {
        expect(traffic1[i]).toBe(traffic2[i])
      }
    })

    it('produces different traffic with different seeds', () => {
      const config = defaultConfig()
      config.trafficNoise = 0.1

      const traffic1 = generateTraffic('spike', config, 1)
      const traffic2 = generateTraffic('spike', config, 2)

      let different = 0
      for (let i = 0; i < traffic1.length; i++) {
        if (Math.abs(traffic1[i] - traffic2[i]) > 1e-6) {
          different++
        }
      }

      // With noise, most values should differ
      expect(different).toBeGreaterThan(100)
    })

    it('all traffic values are non-negative', () => {
      const config = defaultConfig()
      const traffic = generateTraffic('spike', config, 123)

      for (const value of traffic) {
        expect(value).toBeGreaterThanOrEqual(0)
      }
    })

    it('respects durationSec', () => {
      const config = defaultConfig()
      config.durationSec = 300

      const traffic = generateTraffic('steady', config, 1)
      expect(traffic.length).toBe(300)
    })
  })
})
