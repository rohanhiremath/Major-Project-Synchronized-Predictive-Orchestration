/**
 * Traffic scenario generators.
 * Each returns a multiplier of baseline RPS for each second of the 900-second run.
 * All generators are deterministic given a seed.
 *
 * Section 3 of the engine design.
 */

import { mulberry32, boxMuller, createAR1Generator, paretoRandom } from '../prng'
import { ScenarioId } from './types'

/**
 * Pulse helper: a smoothed spike.
 * g(t) is 0 before s, rises linearly over [s, s+rise), holds at 1,
 * falls linearly over [s+rise+hold, s+rise+hold+fall), then returns to 0.
 * Multiplier is applied: 1 + (m - 1) * g(t).
 */
function pulse(
  t: number,
  s: number, // start time
  rise: number, // rise duration
  hold: number, // hold duration
  fall: number, // fall duration
  m: number, // peak multiplier
): number {
  const riseEnd = s + rise
  const holdEnd = s + rise + hold
  const fallEnd = s + rise + hold + fall

  if (t < s) return 1
  if (t < riseEnd) return 1 + ((m - 1) * (t - s)) / rise
  if (t < holdEnd) return m
  if (t < fallEnd) return m - ((m - 1) * (t - holdEnd)) / fall
  return 1
}

/**
 * Steady: baseline traffic, no variation.
 * Multiplier = 1.0 always.
 */
export function generateSteadyBase(_t: number, _duration: number): number {
  return 1
}

/**
 * Sudden spike: 10s rise to 5x, 120s hold, 20s fall.
 * Spike: t=150 to t=280 (at peak t=160 to t=270).
 */
export function generateSpikeBase(t: number, _duration: number): number {
  return pulse(t, 150, 10, 120, 20, 5)
}

/**
 * Gradual ramp: 300s rise to 4x, 150s hold, 60s fall.
 * Ramp: t=150 to t=660 (at peak t=450 to t=600).
 */
export function generateRampBase(t: number, _duration: number): number {
  return pulse(t, 150, 300, 150, 60, 4)
}

/**
 * Daily wave: 3x amplitude cosine over the full duration.
 * Oscillates between 1x and 4x with smooth transitions.
 * Multiplier = 1 + 3 * (0.5 - 0.5 * cos(2π t / T)).
 */
export function generateWaveBase(t: number, duration: number): number {
  return 1 + 3 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / duration))
}

/**
 * Double spike: two 4x spikes separated by ~5 minutes.
 * First spike at t=120, second at t=420 (300s = 5 min apart).
 */
export function generateDoubleSpikeBase(t: number, _duration: number): number {
  const spike1 = pulse(t, 120, 8, 60, 15, 4)
  const spike2 = pulse(t, 420, 8, 60, 15, 4)
  return Math.max(spike1, spike2)
}

/**
 * Unpredictable day: AR(1) baseline + random Pareto spikes.
 * Combines autocorrelated noise (phi=0.9) with heavy-tailed jump events.
 * Models real-world traffic with organic growth and sudden bursts.
 *
 * Base traffic multiplier ranges from ~0.5x to 6x baseline.
 */
export function generateUnpredictableBase(_t: number, _duration: number): number {
  // Note: This is a placeholder; actual implementation happens in generateTraffic()
  // because AR(1) requires state across multiple timesteps.
  // We return 1.0 here and handle it specially in the traffic generator.
  return 1
}

/**
 * Generate base traffic (before noise) for a scenario.
 * Returns a multiplier of the baseline RPS.
 * Note: 'imported' scenario doesn't use a base generator; it's handled specially in generateTraffic.
 */
export function getScenarioBase(scenario: ScenarioId): (t: number, duration: number) => number {
  switch (scenario) {
    case 'steady':
      return generateSteadyBase
    case 'spike':
      return generateSpikeBase
    case 'ramp':
      return generateRampBase
    case 'wave':
      return generateWaveBase
    case 'double-spike':
      return generateDoubleSpikeBase
    case 'unpredictable':
      // AR(1) + Pareto handled specially in generateTraffic()
      return generateUnpredictableBase
    case 'imported':
      // Imported data handled specially in generateTraffic()
      return generateSteadyBase // Placeholder; not used for imported
    default:
      const _never: never = scenario
      throw new Error(`Unknown scenario: ${_never}`)
  }
}

/**
 * Generate full traffic array with deterministic noise.
 * For standard scenarios: λ(t) = λ_base(t) * (1 + σ_n * z_t), clamped to [0, ∞).
 * For unpredictable: AR(1) baseline + Poisson-driven Pareto spikes.
 * For imported: use provided data directly (already normalized to baseline).
 *
 * @param scenario Traffic scenario ID
 * @param baselineRps Baseline requests per second (e.g., 200)
 * @param trafficNoise Noise standard deviation (e.g., 0.03) — ignored for imported/unpredictable
 * @param durationSec Total duration in seconds (default 900)
 * @param seed Random seed for reproducibility
 * @param importedData Optional pre-resampled traffic data for 'imported' scenario
 * @returns Array of traffic values in RPS, one per second
 */
export function generateTraffic(
  scenario: ScenarioId,
  baselineRps: number,
  trafficNoise: number,
  durationSec: number,
  seed: number,
  importedData?: number[],
): number[] {
  // Handle imported scenario with user-provided data
  if (scenario === 'imported') {
    if (importedData && importedData.length === durationSec) {
      return [...importedData]
    }
    // Fallback: return steady baseline if no data provided
    return Array(durationSec).fill(baselineRps)
  }

  // Special handling for unpredictable scenario
  if (scenario === 'unpredictable') {
    return generateUnpredictableTraffic(baselineRps, durationSec, seed)
  }

  // Standard scenario generation with additive noise
  const baseGenerator = getScenarioBase(scenario)
  const traffic: number[] = []
  const noiseRng = mulberry32(seed)

  for (let t = 0; t < durationSec; t++) {
    const base = baseGenerator(t, durationSec)
    const baseRps = baselineRps * base

    // Add noise: z_t ~ N(0, 1)
    let noisy = baseRps
    if (trafficNoise > 0) {
      const z = boxMuller(noiseRng)
      noisy = baseRps * (1 + trafficNoise * z)
    }

    traffic.push(Math.max(0, noisy))
  }

  return traffic
}

/**
 * Generate unpredictable traffic: AR(1) + Poisson-driven Pareto spikes.
 * Combines autocorrelated baseline with heavy-tailed random jump events.
 */
function generateUnpredictableTraffic(baselineRps: number, durationSec: number, seed: number): number[] {
  const rng = mulberry32(seed)

  // AR(1) generator: phi=0.9, mu=1.0 (unity multiplier), sigma=0.15
  const ar1Gen = createAR1Generator(rng, 0.9, 1.0, 0.15)

  // Poisson process for spike arrivals: lambda_spike = 2 spikes per 900s = 1 per 450s
  const poissonRate = 2 / durationSec // Expected number of spikes per second

  // Pareto spike distribution: alpha=1.8 (heavy tail), xm=1.0 (baseline multiplier)
  const paretoAlpha = 1.8
  const paretoScale = 1.0
  const maxMultiplier = 6.0 // Cap spikes at 6x baseline

  const traffic: number[] = []

  for (let t = 0; t < durationSec; t++) {
    // AR(1) baseline
    let multiplier = ar1Gen()

    // Poisson spike arrival (Poisson: P(spike at t) = poissonRate * dt = poissonRate)
    if (rng() < poissonRate) {
      // Generate Pareto spike size
      const spike = paretoRandom(rng, paretoAlpha, paretoScale)
      multiplier = Math.min(maxMultiplier, multiplier + spike)
    }

    // Clamp to reasonable range
    const rps = Math.max(baselineRps * 0.5, Math.min(baselineRps * maxMultiplier, baselineRps * multiplier))
    traffic.push(rps)
  }

  return traffic
}
