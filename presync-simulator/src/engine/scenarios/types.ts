/**
 * Scenario metadata and types.
 * Each scenario defines how traffic changes over the 900-second run.
 */

export type ScenarioId = 'steady' | 'spike' | 'ramp' | 'wave' | 'double-spike' | 'unpredictable' | 'imported'

/**
 * Metadata for a traffic scenario.
 * Used for UI labels, descriptions, and storytelling.
 */
export interface ScenarioMetadata {
  id: ScenarioId
  title: string // Plain-English label for the UI
  description: string // One-sentence explanation
  realWorldExample: string // E.g., "flash sale starts" or "scheduled backup"
}

/**
 * Map of scenario ID to metadata.
 */
export const scenarioMetadata: Record<ScenarioId, ScenarioMetadata> = {
  steady: {
    id: 'steady',
    title: 'Steady traffic',
    description: 'Constant baseline traffic with no spikes or patterns.',
    realWorldExample: 'Normal business hours with consistent load',
  },

  spike: {
    id: 'spike',
    title: 'Sudden Spike',
    description: 'Traffic jumps to 5x baseline in 10 seconds, holds for 2 minutes, then falls.',
    realWorldExample: 'Flash sale starts or social media goes viral',
  },

  ramp: {
    id: 'ramp',
    title: 'Gradual Ramp',
    description: 'Traffic gradually increases to 4x baseline over 5 minutes, holds, then recedes.',
    realWorldExample: 'Major announcement posted, interest builds over time',
  },

  wave: {
    id: 'wave',
    title: 'Daily Wave',
    description: 'Traffic oscillates between 1x and 4x baseline with a smooth, repeating pattern.',
    realWorldExample: 'Intra-day cycles (morning rush, lunch, evening)',
  },

  'double-spike': {
    id: 'double-spike',
    title: 'Double Spike',
    description: 'Two separate spikes (4x) separated by 5 minutes of normal traffic.',
    realWorldExample: 'Two events back-to-back (product launch + press release)',
  },

  unpredictable: {
    id: 'unpredictable',
    title: 'Unpredictable Day',
    description: 'Autocorrelated baseline with random heavy-tailed spikes, modeling real-world variability.',
    realWorldExample: 'Realistic production traffic with organic growth, viral moments, and noise',
  },

  imported: {
    id: 'imported',
    title: 'Your data',
    description: 'Custom traffic trace uploaded from your own CSV file.',
    realWorldExample: 'Your production traffic patterns',
  },
}

/**
 * Get metadata for a scenario by ID.
 */
export function getScenarioMetadata(id: ScenarioId): ScenarioMetadata {
  return scenarioMetadata[id]
}

/**
 * List all scenario IDs.
 */
export function listScenarios(): ScenarioId[] {
  return Object.keys(scenarioMetadata) as ScenarioId[]
}
