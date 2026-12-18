/**
 * CSV Traffic Data Importer
 *
 * Validates and imports traffic traces from CSV files.
 * - Input: single-column CSV with RPS values (60-3600 rows)
 * - Output: resampled array matching simulation duration
 * - Validation: proper formatting, reasonable value ranges
 */

export interface ImportResult {
  success: boolean
  data?: number[] // Resampled traffic data
  error?: string // Error message if import failed
}

/**
 * Parse CSV text: single column of numeric values.
 * Accepts different line endings (CRLF, LF).
 * Skips empty lines and optional header row.
 *
 * @param csvText Raw CSV text
 * @returns Array of numeric values or error message
 */
function parseCSV(csvText: string): { values: number[]; error: string | null } {
  const lines = csvText.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0)

  if (lines.length === 0) {
    return { values: [], error: 'CSV file is empty' }
  }

  const values: number[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Skip potential header (common headers: "rps", "requests", "traffic", etc.)
    if (i === 0 && isNaN(Number(line))) {
      continue
    }

    const value = Number(line)

    // Check if valid number
    if (isNaN(value)) {
      return { values: [], error: `Invalid number on line ${i + 1}: "${line}"` }
    }

    // Check if negative
    if (value < 0) {
      return { values: [], error: `Negative value not allowed on line ${i + 1}: ${value}` }
    }

    values.push(value)
  }

  return { values, error: null }
}

/**
 * Validate CSV data constraints.
 */
function validateData(values: number[]): string | null {
  // Check row count (60-3600)
  if (values.length < 60) {
    return `Too few data points: ${values.length} (minimum 60 required)`
  }

  if (values.length > 3600) {
    return `Too many data points: ${values.length} (maximum 3600 allowed)`
  }

  // Check for reasonable ranges (allow some flexibility)
  const max = Math.max(...values)

  // Allow very small data (e.g., testing) or very large (e.g., spike events)
  // Just check for insane outliers
  if (max > 1000000) {
    return `Value too large: ${max} RPS (unrealistic)`
  }

  // All zeros is suspicious
  if (max === 0) {
    return 'All values are zero'
  }

  return null
}

/**
 * Resample traffic data to match simulation duration.
 * Uses linear interpolation for upsampling, averaging for downsampling.
 *
 * @param inputData Original traffic data points
 * @param targetLength Target length (e.g., 900 for 15 minutes at 1-second resolution)
 * @returns Resampled data array
 */
function resampleData(inputData: number[], targetLength: number): number[] {
  if (inputData.length === targetLength) {
    return [...inputData] // Return copy
  }

  const output: number[] = []
  const scale = (inputData.length - 1) / (targetLength - 1)

  for (let i = 0; i < targetLength; i++) {
    const sourceIndex = i * scale
    const lowerIndex = Math.floor(sourceIndex)
    const upperIndex = Math.ceil(sourceIndex)
    const fraction = sourceIndex - lowerIndex

    if (lowerIndex === upperIndex) {
      // Exact index
      output.push(inputData[lowerIndex])
    } else {
      // Linear interpolation between two points
      const lower = inputData[lowerIndex]
      const upper = inputData[upperIndex]
      const interpolated = lower * (1 - fraction) + upper * fraction
      output.push(interpolated)
    }
  }

  return output
}

/**
 * Import and validate CSV traffic data.
 * Main entry point for CSV import feature.
 *
 * @param csvText Raw CSV file text
 * @param targetDuration Desired simulation duration in seconds (e.g., 900)
 * @returns Import result with resampled data or error
 */
export function importCSV(csvText: string, targetDuration: number = 900): ImportResult {
  // Step 1: Parse CSV
  const { values, error: parseError } = parseCSV(csvText)
  if (parseError) {
    return { success: false, error: parseError }
  }

  // Step 2: Validate data
  const validationError = validateData(values)
  if (validationError) {
    return { success: false, error: validationError }
  }

  // Step 3: Resample to target duration
  const resampled = resampleData(values, targetDuration)

  return { success: true, data: resampled }
}

/**
 * Generate a sample CSV for testing/documentation.
 * Returns CSV text with 100 data points showing a pulse pattern.
 */
export function generateSampleCSV(): string {
  const lines: string[] = ['rps'] // Header

  for (let i = 0; i < 100; i++) {
    // Pulse: low -> high -> low
    let rps: number
    if (i < 25) {
      rps = 100 + (i / 25) * 150 // Rise from 100 to 250
    } else if (i < 75) {
      rps = 250 // Hold at 250
    } else {
      rps = 250 - ((i - 75) / 25) * 150 // Fall to 100
    }

    lines.push(rps.toFixed(1))
  }

  return lines.join('\n')
}
