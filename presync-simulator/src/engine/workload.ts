/**
 * Traffic scenario generation (legacy interface).
 * Now delegates to src/engine/scenarios/.
 * Kept for backward compatibility with existing code.
 */

import { SimConfig } from './types'
import { generateTraffic as generateTrafficImpl, getScenarioBase } from './scenarios/generators'

/**
 * Generate the full traffic array for a scenario with deterministic noise.
 * This is the legacy interface; prefer using scenarios module directly.
 */
export function generateTraffic(
  scenario: string,
  config: SimConfig,
  seed: number,
  importedData?: number[],
): number[] {
  return generateTrafficImpl(
    scenario as any,
    config.baselineRps,
    config.trafficNoise,
    config.durationSec,
    seed,
    importedData,
  )
}

/**
 * Legacy trafficBase function for backward compatibility.
 */
export function trafficBase(scenario: string, t: number, durationSec: number): number {
  const gen = getScenarioBase(scenario as any)
  return gen(t, durationSec)
}
