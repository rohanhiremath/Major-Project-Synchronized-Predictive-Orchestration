import { describe, it, expect } from 'vitest'
import { mulberry32, hashToSeed, xorSeeds, boxMuller, clamp } from '../prng'

describe('PRNG', () => {
  describe('mulberry32', () => {
    it('produces deterministic sequences', () => {
      const seed = 12345
      const gen1 = mulberry32(seed)
      const gen2 = mulberry32(seed)

      for (let i = 0; i < 100; i++) {
        const v1 = gen1()
        const v2 = gen2()
        expect(v1).toBe(v2)
      }
    })

    it('produces values in [0, 1)', () => {
      const gen = mulberry32(42)
      for (let i = 0; i < 1000; i++) {
        const v = gen()
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThan(1)
      }
    })

    it('produces different sequences for different seeds', () => {
      const gen1 = mulberry32(1)
      const gen2 = mulberry32(2)

      let same = 0
      for (let i = 0; i < 100; i++) {
        if (Math.abs(gen1() - gen2()) < 1e-10) same++
      }

      // With overwhelming probability, different seeds give different sequences
      expect(same).toBeLessThan(5)
    })
  })

  describe('boxMuller', () => {
    it('produces standard normal distribution', () => {
      const gen = mulberry32(1)
      const samples: number[] = []

      for (let i = 0; i < 10000; i++) {
        samples.push(boxMuller(gen))
      }

      // Mean should be close to 0
      const mean = samples.reduce((a, b) => a + b) / samples.length
      expect(Math.abs(mean)).toBeLessThan(0.05)

      // Variance should be close to 1
      const variance = samples.reduce((sum, x) => sum + (x - mean) ** 2) / samples.length
      expect(Math.abs(variance - 1)).toBeLessThan(0.1)
    })
  })

  describe('clamp', () => {
    it('clamps values to [min, max]', () => {
      expect(clamp(5, 0, 10)).toBe(5)
      expect(clamp(-5, 0, 10)).toBe(0)
      expect(clamp(15, 0, 10)).toBe(10)
      expect(clamp(0, 0, 10)).toBe(0)
      expect(clamp(10, 0, 10)).toBe(10)
    })
  })

  describe('hashToSeed', () => {
    it('produces deterministic seeds from strings', () => {
      const seed1 = hashToSeed('test')
      const seed2 = hashToSeed('test')
      expect(seed1).toBe(seed2)
    })

    it('produces different seeds for different strings', () => {
      const seed1 = hashToSeed('test1')
      const seed2 = hashToSeed('test2')
      expect(seed1).not.toBe(seed2)
    })
  })

  describe('xorSeeds', () => {
    it('XORs two seeds deterministically', () => {
      const a = 0x12345678
      const b = 0xabcdef00
      const result = xorSeeds(a, b)
      // Result is unsigned (>>> 0)
      const expected = ((a ^ b) >>> 0)
      expect(result).toBe(expected)
    })
  })
})
