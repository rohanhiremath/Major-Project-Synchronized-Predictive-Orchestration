/**
 * Deterministic random number generation.
 * All randomness goes through here. No Math.random() in production paths.
 *
 * Uses mulberry32 (a simple, fast 32-bit seeded PRNG) and Box-Muller for
 * standard normal distribution.
 */

/**
 * Mulberry32 PRNG — returns a seeded generator function.
 * Deterministic: same seed always gives the same sequence.
 */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Simple hash of a string to a 32-bit integer seed.
 * Used to seed per-event or per-scenario streams.
 */
export function hashToSeed(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) ^ s.charCodeAt(i)
    h = h & h // Convert to 32-bit integer
  }
  return Math.abs(h)
}

/**
 * XOR two 32-bit integers to combine seeds.
 */
export function xorSeeds(a: number, b: number): number {
  return (a ^ b) >>> 0
}

/**
 * Box-Muller: standard normal distribution N(0, 1).
 * Requires uniform [0, 1] RNG.
 * Returns two independent normals; we just use one per call and discard the other
 * (or cache it for efficiency, but we don't for simplicity).
 */
export function boxMuller(uniform: () => number): number {
  const u1 = uniform()
  const u2 = uniform()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return z
}

/**
 * Clamp a value to [min, max].
 */
export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x))
}

/**
 * AR(1) - Autoregressive order 1 process.
 * X_t = phi * X_{t-1} + (1 - phi) * mu + sigma * z_t
 * where z_t ~ N(0, 1) and phi is the autocorrelation coefficient (0 < phi < 1).
 *
 * @param uniform Uniform RNG function
 * @param phi Autocorrelation coefficient (e.g., 0.9 for strong persistence)
 * @param mu Mean of the process
 * @param sigma Standard deviation of innovations
 * @returns Function that generates next AR(1) value
 */
export function createAR1Generator(
  uniform: () => number,
  phi: number,
  mu: number,
  sigma: number,
): () => number {
  let prev = mu // Initialize to mean

  return () => {
    const z = boxMuller(uniform)
    const next = phi * prev + (1 - phi) * mu + sigma * z
    prev = next
    return next
  }
}

/**
 * Pareto distribution with shape parameter alpha and scale xm.
 * P(X > x) = (xm / x) ^ alpha for x >= xm.
 * Mean = alpha * xm / (alpha - 1) for alpha > 1.
 *
 * @param uniform Uniform RNG function
 * @param alpha Shape parameter (> 0, typically 1.5-3 for heavy tails)
 * @param xm Scale parameter (minimum value)
 * @returns Pareto-distributed random value
 */
export function paretoRandom(uniform: () => number, alpha: number, xm: number): number {
  const u = uniform()
  return xm / Math.pow(u, 1 / alpha)
}

/**
 * Lognormal distribution for multiplicative jitter.
 * X ~ exp(Y) where Y ~ N(0, sigma²).
 * Mean is exp(sigma² / 2).
 * Used for per-pod variability in startup times (sigma typically 0.15-0.3).
 *
 * @param uniform Uniform RNG function
 * @param sigma Standard deviation of underlying normal (default 0.25)
 * @returns Lognormal multiplier (> 0, centered around 1)
 */
export function lognormalRandom(uniform: () => number, sigma: number = 0.25): number {
  const z = boxMuller(uniform)
  return Math.exp(sigma * z)
}
