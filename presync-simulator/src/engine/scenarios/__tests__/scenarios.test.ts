import { describe, it, expect } from 'vitest'
import {
  generateTraffic,
  getScenarioBase,
  getScenarioMetadata,
  listScenarios,
} from '../index'

const DURATION = 900

describe('Scenario Metadata', () => {
  it('provides metadata for all scenarios', () => {
    const scenarios = listScenarios()
    expect(scenarios).toHaveLength(7)

    for (const id of scenarios) {
      const meta = getScenarioMetadata(id)
      expect(meta.id).toBe(id)
      expect(meta.title).toBeTruthy()
      expect(meta.description).toBeTruthy()
      expect(meta.realWorldExample).toBeTruthy()
    }
  })

  it('has descriptive titles and examples', () => {
    const steady = getScenarioMetadata('steady')
    expect(steady.title).toBe('Steady traffic')
    expect(steady.description).toContain('Constant') // 'C' is capitalized

    const spike = getScenarioMetadata('spike')
    expect(spike.title).toBe('Sudden Spike')
    expect(spike.realWorldExample).toMatch(/flash sale|viral/i)
  })
})

describe('Traffic Base Generators', () => {
  describe('steady', () => {
    it('returns 1.0 at all times', () => {
      const gen = getScenarioBase('steady')
      for (let t = 0; t < DURATION; t += 100) {
        expect(gen(t, DURATION)).toBe(1)
      }
    })
  })

  describe('spike', () => {
    it('stays at 1.0 before t=150', () => {
      const gen = getScenarioBase('spike')
      for (let t = 0; t < 150; t++) {
        expect(gen(t, DURATION)).toBeCloseTo(1, 2)
      }
    })

    it('rises over 10 seconds (t=150 to t=160)', () => {
      const gen = getScenarioBase('spike')
      const v150 = gen(150, DURATION)
      const v160 = gen(160, DURATION)
      expect(v150).toBeLessThan(v160)
      expect(v160).toBeCloseTo(5, 1) // Should be at 5x
    })

    it('holds at 5x for 120 seconds (t=160 to t=280)', () => {
      const gen = getScenarioBase('spike')
      for (let t = 160; t < 280; t += 10) {
        expect(gen(t, DURATION)).toBeCloseTo(5, 1)
      }
    })

    it('falls over 20 seconds (t=280 to t=300)', () => {
      const gen = getScenarioBase('spike')
      const v280 = gen(280, DURATION)
      const v300 = gen(300, DURATION)
      expect(v280).toBeGreaterThan(v300)
      expect(v300).toBeCloseTo(1, 1)
    })

    it('returns to 1.0 after t=300', () => {
      const gen = getScenarioBase('spike')
      for (let t = 300; t < DURATION; t += 100) {
        expect(gen(t, DURATION)).toBeCloseTo(1, 2)
      }
    })
  })

  describe('ramp', () => {
    it('stays at 1.0 before t=150', () => {
      const gen = getScenarioBase('ramp')
      for (let t = 0; t < 150; t += 50) {
        expect(gen(t, DURATION)).toBeCloseTo(1, 2)
      }
    })

    it('rises gradually from t=150 to t=450 (300s ramp)', () => {
      const gen = getScenarioBase('ramp')
      const v150 = gen(150, DURATION)
      const v300 = gen(300, DURATION)
      const v450 = gen(450, DURATION)

      expect(v150).toBeLessThan(v300)
      expect(v300).toBeLessThan(v450)
      expect(v450).toBeCloseTo(4, 1) // Peak at 4x
    })

    it('holds at 4x for 150 seconds (t=450 to t=600)', () => {
      const gen = getScenarioBase('ramp')
      for (let t = 450; t < 600; t += 25) {
        expect(gen(t, DURATION)).toBeCloseTo(4, 1)
      }
    })

    it('falls over 60 seconds (t=600 to t=660)', () => {
      const gen = getScenarioBase('ramp')
      const v600 = gen(600, DURATION)
      const v660 = gen(660, DURATION)
      expect(v600).toBeGreaterThan(v660)
      expect(v660).toBeCloseTo(1, 1)
    })
  })

  describe('wave', () => {
    it('oscillates between ~1 and ~4', () => {
      const gen = getScenarioBase('wave')
      const samples: number[] = []
      for (let t = 0; t < DURATION; t += 10) {
        samples.push(gen(t, DURATION))
      }

      const min = Math.min(...samples)
      const max = Math.max(...samples)

      expect(min).toBeGreaterThan(0.5)
      expect(max).toBeLessThan(4.5)
    })

    it('has mean around 2.5', () => {
      const gen = getScenarioBase('wave')
      let sum = 0
      for (let t = 0; t < DURATION; t++) {
        sum += gen(t, DURATION)
      }
      const mean = sum / DURATION
      expect(Math.abs(mean - 2.5)).toBeLessThan(0.1)
    })
  })

  describe('double-spike', () => {
    it('has first spike around t=120', () => {
      const gen = getScenarioBase('double-spike')
      expect(gen(119, DURATION)).toBeLessThan(gen(130, DURATION))
      expect(gen(130, DURATION)).toBeCloseTo(4, 1)
    })

    it('returns to ~1 between spikes', () => {
      const gen = getScenarioBase('double-spike')
      // Around t=250, should be back to baseline
      expect(gen(250, DURATION)).toBeLessThan(1.5)
    })

    it('has second spike around t=420', () => {
      const gen = getScenarioBase('double-spike')
      expect(gen(419, DURATION)).toBeLessThan(gen(430, DURATION))
      expect(gen(430, DURATION)).toBeCloseTo(4, 1)
    })

    it('separates spikes by ~300 seconds (5 minutes)', () => {
      const gen = getScenarioBase('double-spike')
      const peak1 = 130 // First spike peak
      const peak2 = 430 // Second spike peak
      const separation = peak2 - peak1
      expect(separation).toBe(300)
      expect(gen(peak1, DURATION)).toBeCloseTo(4, 1)
      expect(gen(peak2, DURATION)).toBeCloseTo(4, 1)
    })
  })
})

describe('Traffic Generation with Noise', () => {
  it('produces deterministic output with same seed', () => {
    const traffic1 = generateTraffic('spike', 200, 0, 300, 42)
    const traffic2 = generateTraffic('spike', 200, 0, 300, 42)

    expect(traffic1.length).toBe(300)
    expect(traffic2.length).toBe(300)

    for (let i = 0; i < traffic1.length; i++) {
      expect(traffic1[i]).toBe(traffic2[i])
    }
  })

  it('produces different output with different seeds', () => {
    const traffic1 = generateTraffic('spike', 200, 0.1, 300, 1)
    const traffic2 = generateTraffic('spike', 200, 0.1, 300, 2)

    let different = 0
    for (let i = 0; i < traffic1.length; i++) {
      if (Math.abs(traffic1[i] - traffic2[i]) > 0.5) {
        different++
      }
    }

    // Most values should differ with different seeds
    expect(different).toBeGreaterThan(100)
  })

  it('produces only non-negative values', () => {
    const traffic = generateTraffic('spike', 200, 0.2, 300, 123)

    for (const value of traffic) {
      expect(value).toBeGreaterThanOrEqual(0)
    }
  })

  it('respects noise parameter', () => {
    const noNoiseTraffic = generateTraffic('spike', 200, 0, 300, 1)
    const withNoiseTraffic = generateTraffic('spike', 200, 0.3, 300, 1)

    // With noise, there should be more variance
    let noDiffCount = 0
    for (let i = 0; i < noNoiseTraffic.length; i++) {
      if (Math.abs(noNoiseTraffic[i] - withNoiseTraffic[i]) < 0.01) {
        noDiffCount++
      }
    }

    // Most values should differ (not exactly the same after noise)
    expect(noDiffCount).toBeLessThan(50)
  })

  it('respects duration parameter', () => {
    const traffic100 = generateTraffic('steady', 200, 0, 100, 1)
    const traffic500 = generateTraffic('steady', 200, 0, 500, 1)

    expect(traffic100.length).toBe(100)
    expect(traffic500.length).toBe(500)
  })

  it('respects baseline RPS', () => {
    const baseline200 = generateTraffic('steady', 200, 0, 50, 1)
    const baseline100 = generateTraffic('steady', 100, 0, 50, 1)

    // All baseline200 values should be ~2x baseline100
    for (let i = 0; i < baseline200.length; i++) {
      expect(baseline200[i]).toBeCloseTo(2 * baseline100[i], 1)
    }
  })
})

describe('All Scenarios', () => {
  const scenarios = listScenarios()

  it('generates traffic for each scenario', () => {
    for (const scenario of scenarios) {
      const traffic = generateTraffic(scenario, 200, 0, 300, 1)
      expect(traffic.length).toBe(300)
      expect(traffic.every((v) => typeof v === 'number')).toBe(true)
    }
  })

  it('produces reproducible results per seed', () => {
    for (const scenario of scenarios) {
      const run1 = generateTraffic(scenario, 200, 0.05, 100, 999)
      const run2 = generateTraffic(scenario, 200, 0.05, 100, 999)

      for (let i = 0; i < run1.length; i++) {
        expect(run1[i]).toBe(run2[i])
      }
    }
  })
})
