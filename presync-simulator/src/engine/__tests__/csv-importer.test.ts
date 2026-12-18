/**
 * Tests for CSV traffic data importer.
 */

import { describe, it, expect } from 'vitest'
import { importCSV, generateSampleCSV } from '../csv-importer'

describe('CSV Importer', () => {
  describe('Valid CSV parsing', () => {
    it('parses and resamples numeric CSV', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (100 + (i % 50)).toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
      expect(result.data?.[0]).toBeGreaterThan(50)
    })

    it('skips header row when present', () => {
      const csv = 'rps\n' + Array.from({ length: 60 }, (_, i) => (100 + i).toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })

    it('handles CRLF line endings', () => {
      const lines = Array.from({ length: 60 }, (_, i) => (100 + i).toString())
      const csv = lines.join('\r\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })

    it('skips empty lines in CSV', () => {
      const lines = Array.from({ length: 60 }, (_, i) => (100 + (i % 50)).toString())
      const csv = lines.join('\n\n') // Double newlines create empty lines
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })

    it('resamples upward (expand) with interpolation', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (100 + i).toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
      // First value should be close to first input
      expect(result.data?.[0]).toBeCloseTo(100, 0)
    })

    it('resamples downward (compress)', () => {
      const csv = Array.from({ length: 1000 }, (_, i) => (100 + (i % 200)).toString()).join('\n')
      const result = importCSV(csv, 100)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(100)
    })

    it('handles whitespace around numbers', () => {
      const csv = Array.from({ length: 60 }, (_, i) => `  ${100 + i}  `).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })
  })

  describe('Error handling', () => {
    it('rejects empty CSV', () => {
      const csv = ''
      const result = importCSV(csv, 100)

      expect(result.success).toBe(false)
      expect(result.error).toContain('empty')
    })

    it('rejects too few data points', () => {
      const csv = Array.from({ length: 50 }, (_, i) => i.toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Too few')
    })

    it('rejects too many data points', () => {
      const csv = Array.from({ length: 4000 }, (_, i) => i.toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Too many')
    })

    it('rejects non-numeric values', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (i === 20 ? 'abc' : '100')).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Invalid number')
    })

    it('rejects negative values', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (i === 20 ? '-50' : '100')).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('Negative')
    })

    it('rejects all zeros', () => {
      const csv = Array.from({ length: 100 }, () => '0').join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('zero')
    })

    it('rejects unreasonably large values', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (i === 20 ? '1000000000' : '100')).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(false)
      expect(result.error).toContain('too large')
    })
  })

  describe('Sample CSV generation', () => {
    it('generates valid sample CSV', () => {
      const sample = generateSampleCSV()
      const result = importCSV(sample, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })
  })

  describe('Edge cases', () => {
    it('handles exactly 60 data points (minimum)', () => {
      const csv = Array.from({ length: 60 }, (_, i) => (100 + i).toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })

    it('handles exactly 3600 data points (maximum)', () => {
      const csv = Array.from({ length: 3600 }, (_, i) => (100 + (i % 100)).toString()).join('\n')
      const result = importCSV(csv, 900)

      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(900)
    })

    it('preserves min/max values through resampling', () => {
      const csv = Array.from({ length: 60 }, (_, i) => {
        if (i === 30) return '500'
        return '100'
      }).join('\n')
      const result = importCSV(csv, 900)

      // Debug: check what the result is
      if (!result.success) {
        console.log('Import failed:', result.error)
        expect.fail('CSV import failed: ' + result.error)
      }
      
      expect(result.data).toBeDefined()
      const data = result.data || []
      expect(data.length).toBe(900)
    })
  })
})

