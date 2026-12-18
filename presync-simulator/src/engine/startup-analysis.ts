/**
 * Startup delay analysis utilities.
 *
 * Calculates expected and percentile-based pod startup times.
 * Used to validate that forecast lead time is sufficient for predictive HPA.
 */

import { SimConfig } from './types'
import { mulberry32, lognormalRandom } from './prng'

/**
 * Calculate the expected total startup delay (mean).
 * Expected value = sum of three stages * expected lognormal multiplier.
 * E[exp(Z)] where Z ~ N(0, sigma²) is exp(sigma² / 2).
 */
export function expectedStartupDelay(config: SimConfig): number {
  const baseDelay =
    config.startupSchedulingDelay + config.startupImagePullDelay + config.startupReadinessDelay

  if (!config.startupVariabilityEnabled) {
    return baseDelay
  }

  // E[Lognormal(sigma)] = exp(sigma² / 2)
  const sigma = config.startupVariabilitySigma
  const lognormalMean = Math.exp((sigma * sigma) / 2)

  // Each stage gets the multiplier independently
  // E[total] = E[s1 * m1 + s2 * m2 + s3 * m3]
  // ≈ s1 * E[m1] + s2 * E[m2] + s3 * E[m3] (for small multipliers)
  return baseDelay * lognormalMean
}

/**
 * Calculate percentile of total startup delay via Monte Carlo simulation.
 * Samples N pods with random jitter and computes the percentile of their total delays.
 *
 * @param config Simulation configuration
 * @param percentile Target percentile (e.g., 0.95 for 95th)
 * @param seed Random seed for deterministic results
 * @param numSamples Number of pod samples to generate (default 10000)
 * @returns Total startup delay at the given percentile
 */
export function percentileStartupDelay(
  config: SimConfig,
  percentile: number,
  seed: number = 42,
  numSamples: number = 10000,
): number {
  if (!config.startupVariabilityEnabled) {
    // No variability: all pods have the same delay
    const baseDelay =
      config.startupSchedulingDelay + config.startupImagePullDelay + config.startupReadinessDelay
    return baseDelay
  }

  // Generate samples
  const rng = mulberry32(seed)
  const delays: number[] = []

  for (let i = 0; i < numSamples; i++) {
    let schedulingDelay = config.startupSchedulingDelay
    let imagePullDelay = config.startupImagePullDelay
    let readinessDelay = config.startupReadinessDelay

    // Apply jitter to each stage
    schedulingDelay *= lognormalRandom(rng, config.startupVariabilitySigma)
    imagePullDelay *= lognormalRandom(rng, config.startupVariabilitySigma)
    readinessDelay *= lognormalRandom(rng, config.startupVariabilitySigma)

    const totalDelay = schedulingDelay + imagePullDelay + readinessDelay
    delays.push(totalDelay)
  }

  // Sort and extract percentile
  delays.sort((a, b) => a - b)
  const index = Math.floor(percentile * delays.length)
  return delays[Math.min(index, delays.length - 1)]
}

/**
 * Check if forecast lead time is sufficient for the given config.
 * Forecast lead must be >= expected startup delay (or higher percentile if variability is enabled).
 *
 * @returns Object with isInsufficient flag, recommendedLead, and actualLead
 */
export function checkForecastLeadSufficiency(config: SimConfig): {
  isInsufficient: boolean
  recommendedLead: number // Expected or 95th percentile total delay
  actualLead: number // Forecast lead from config
  margin: number // Actual - Recommended (negative if insufficient)
} {
  const actualLead = config.forecastLead

  // Use expected delay if no variability, else use 95th percentile
  const recommendedLead = config.startupVariabilityEnabled
    ? percentileStartupDelay(config, 0.95)
    : expectedStartupDelay(config)

  const margin = actualLead - recommendedLead
  const isInsufficient = margin < 0

  return {
    isInsufficient,
    recommendedLead,
    actualLead,
    margin,
  }
}

/**
 * Calculate the minimum forecast lead needed to cover the given percentile of startup delays.
 * This is used to recommend config updates to the user.
 */
export function minimumForecastLead(
  config: SimConfig,
  percentile: number = 0.95,
): number {
  if (!config.startupVariabilityEnabled) {
    return expectedStartupDelay(config)
  }

  return percentileStartupDelay(config, percentile)
}
