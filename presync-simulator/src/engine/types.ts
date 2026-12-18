/**
 * Core types for the PreSync Simulator engine.
 * All traffic, pod counts, and timings are deterministic given a seed.
 * No randomness outside of the PRNG modules.
 */

// ── Scenario ────────────────────────────────────────────────────────────────
export type ScenarioId = 'steady' | 'spike' | 'ramp' | 'wave' | 'double-spike' | 'unpredictable' | 'imported'

// ── Configuration ──────────────────────────────────────────────────────────
export interface SimConfig {
  // Simulation duration
  durationSec: number // T, default 900

  // Traffic
  baselineRps: number // λ0, default 200
  trafficNoise: number // σ_n, default 0.03

  // Cluster
  podCapacityRps: number // μ, default 100
  minReplicas: number // default 2
  maxReplicas: number // default 30
  serviceTimeMs: number // s, default 50

  // Autoscaling
  targetUtilization: number // u_target, default 0.60
  syncPeriod: number // P, default 15 s
  metricLag: number // L, default 15 s
  tolerance: number // tol, default 0.10
  startupDelay: number // D, default 30 s (deprecated; use stages below)
  startupSchedulingDelay: number // scheduling delay, default 3 s
  startupImagePullDelay: number // image pull delay, default 15 s
  startupReadinessDelay: number // readiness delay, default 12 s
  startupVariabilityEnabled: boolean // enable lognormal jitter, default false
  startupVariabilitySigma: number // σ for lognormal, default 0.25
  scaleDownWindow: number // W_down, default 300 s

  // SLA
  slaMs: number // default 500 ms
  maxResponseMs: number // W_max, default 10000 ms

  // Predictive (forecaster stand-in)
  forecastLead: number // H, default 90 s
  forecastReliability: number // r, default 0.9469
  forecastPrecision: number // precision, default 1.0
  forecastNoise: number // σ_f, default 0.10
  spikeThreshold: number // θ, default 1.4
  sizingQuantile: string // q90 by default
  falseAlarmHold: number // default 60 s

  // Internal
  rhoCap: number // 0.95, queueing curve limit
}

export function defaultConfig(): SimConfig {
  return {
    durationSec: 900,
    baselineRps: 200,
    trafficNoise: 0.03,
    podCapacityRps: 100,
    minReplicas: 2,
    maxReplicas: 30,
    serviceTimeMs: 50,
    targetUtilization: 0.60,
    syncPeriod: 15,
    metricLag: 15,
    tolerance: 0.10,
    startupDelay: 30, // kept for backward compatibility
    startupSchedulingDelay: 3,
    startupImagePullDelay: 15,
    startupReadinessDelay: 12,
    startupVariabilityEnabled: false,
    startupVariabilitySigma: 0.25,
    scaleDownWindow: 300,
    slaMs: 500,
    maxResponseMs: 10000,
    forecastLead: 90,
    forecastReliability: 1.0,
    forecastPrecision: 1.0,
    forecastNoise: 0.10,
    spikeThreshold: 1.2,
    sizingQuantile: 'q90',
    falseAlarmHold: 60,
    rhoCap: 0.95,
  }
}

// ── Pod state ──────────────────────────────────────────────────────────────
/**
 * Pod lifecycle stages:
 * 1. Scheduling: requested pod added to queue
 * 2. Image pull: container image downloaded (after scheduling)
 * 3. Readiness: pod boots and passes health checks (after pull)
 * 
 * readyAt = t + schedulingDelay + imagePullDelay + readinessDelay
 * (or with jitter: modified delays + multiplicative lognormal factors)
 */
export interface Pod {
  startTime: number // tick when scale-up request issued
  schedulingDelay: number // time to scheduler decision (default 3s)
  imagePullDelay: number // time to pull image (default 15s)
  readinessDelay: number // time to readiness (default 12s)
  // Convenience: readyAt = startTime + schedulingDelay + imagePullDelay + readinessDelay
  readyAt?: number
}

// ── Cluster state at a tick ────────────────────────────────────────────────
export interface ClusterState {
  t: number // current tick (0 to T-1)
  ready: number // R_t, ready pods
  starting: number // S_t, pods in startup
  total: number // N_t = R_t + S_t
  pods: Pod[] // all pods with their readyAt times
  capacity: number // C_t = R_t · μ
  backlog: number // Q_t, requests waiting to be served
  backlogCap: number // Q_cap_t, max backlog
}

// ── Response time percentiles (per tick)
export interface ResponseTimePercentiles {
  p50: number // ms
  p95: number // ms
  p99: number // ms
}

// ── Timeline row (one per tick) ────────────────────────────────────────────
export interface TimelineRow {
  t: number
  traffic: number // λ_t
  ready: number // R_t
  starting: number // S_t
  total: number // N_t
  capacity: number // C_t
  utilization: number // ρ_t = λ_t / C_t
  served: number // served_t
  backlog: number // Q_t
  dropped: number // dropped_t
  responseTime: number // W_t (ms) — DEPRECATED: use responseTimePercentiles.p95
  responseTimePercentiles: ResponseTimePercentiles // p50, p95, p99 (ms)
  violation: boolean // p95 > slaMs
  slowRequests: number // λ_t if violation, else 0
  desired: number // desired replicas (from policy)
  policyLabel: string // 'reactive' or 'predictive' or 'forecast'
  forecastQ50?: number // predicted peak traffic
  forecastQ10?: number
  forecastQ90?: number
}

// ── Autoscaler policy interface ────────────────────────────────────────────
export interface PolicyDecision {
  desired: number
  label: string
}

export interface HPAPolicy {
  decide(
    tick: number,
    state: ClusterState,
    traffic: number[],
    history: TimelineRow[],
    config: SimConfig,
  ): PolicyDecision
}

// ── Simulation result ──────────────────────────────────────────────────────
export interface SimResult {
  scenario: ScenarioId
  config: SimConfig
  timeline: TimelineRow[]
  seed: number

  // Computed metrics (from section 7)
  metrics: {
    slowSeconds: number // V = Σ 1[p95_t > slaMs]
    peakWaitMs: number // max p95_t
    peakP99Ms: number // max p99_t
    averageWaitMs: number // mean p95_t
    slowRequests: number // Σ λ_t · 1[violation_t]
    failedRequests: number // Σ dropped_t
    peakBacklog: number // max Q_t
    podSeconds: number // Σ N_t
    extraCostPercent: number // only set when comparing two results
    overProvisioned: number // Σ max(0, N_t - ceil(λ_t / (μ · 0.9)))
    timeToCover: number // first t where C_t >= λ_t / 0.9 for 10 consecutive s
  }
}

// ── Forecaster event (for predictive HPA) ──────────────────────────────────
export interface ForecastEvent {
  eventId: number
  startTick: number
  endTick: number
  detected: boolean // true if r draw succeeds
  sizeError: number // ε_e from σ_f · z clamped to [-0.3, 0.3]
  isFalseAlarm: boolean
  falseAlarmEndTick?: number
}
