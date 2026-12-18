/**
 * EventNarrator: Detects key events in timeline and generates plain-English captions.
 * Events: traffic spikes, scale-up decisions, pod readiness, SLA violations, recovery.
 */

import type { TimelineRow } from '../engine'

export interface TimelineEvent {
  time: number // When event occurred
  type: 'spike' | 'spike_end' | 'scale_up' | 'pods_ready' | 'violation' | 'recovery'
  caption: string // Plain English description
}

/**
 * Analyze timeline and extract key events with captions.
 */
export function detectEvents(timeline: TimelineRow[]): TimelineEvent[] {
  const events: TimelineEvent[] = []

  if (timeline.length === 0) return events

  const baseline = timeline[0].traffic * 1.1 // 10% tolerance for spike detection

  let inSpike = false
  let spikeMaxTraffic = 0

  let inViolation = false
  let violationStartTime = 0

  let lastPods = timeline[0].total
  const podStartDelayMs = 30000 // Rough estimate based on typical startup
  const podStartDelaySeconds = podStartDelayMs / 1000

  for (let t = 0; t < timeline.length; t++) {
    const row = timeline[t]
    const prevRow = t > 0 ? timeline[t - 1] : row

    // Detect traffic spike
    if (row.traffic > baseline && !inSpike) {
      inSpike = true
      spikeMaxTraffic = row.traffic
      const multiplier = Math.round((row.traffic / timeline[0].traffic) * 10) / 10
      events.push({
        time: t,
        type: 'spike',
        caption: `Traffic just jumped ${multiplier}x (${Math.round(row.traffic)} req/s)`,
      })
    } else if (row.traffic <= baseline && inSpike) {
      inSpike = false
      events.push({
        time: t,
        type: 'spike_end',
        caption: 'Traffic returned to normal',
      })
    }

    // Update spike max
    if (inSpike && row.traffic > spikeMaxTraffic) {
      spikeMaxTraffic = row.traffic
    }

    // Detect scale-up decisions
    if (row.total > lastPods) {
      const added = row.total - lastPods
      const readyAtEstimate = Math.round(podStartDelaySeconds)
      events.push({
        time: t,
        type: 'scale_up',
        caption: `New pods requested (+${added}). They'll be ready in ~${readyAtEstimate}s`,
      })
    }

    // Detect when new pods become ready (capacity increased significantly)
    if (row.capacity > prevRow.capacity * 1.05 && row.total === lastPods) {
      events.push({
        time: t,
        type: 'pods_ready',
        caption: 'New pods are now serving requests',
      })
    }

    // Detect SLA violations
    if (row.violation && !inViolation) {
      inViolation = true
      violationStartTime = t
      events.push({
        time: t,
        type: 'violation',
        caption: `Users saw slow pages (${Math.round(row.responseTime)}ms > 200ms)`,
      })
    } else if (!row.violation && inViolation) {
      inViolation = false
      const duration = t - violationStartTime
      events.push({
        time: t,
        type: 'recovery',
        caption: `Service recovered after ${duration}s of slowness`,
      })
    }

    lastPods = row.total
  }

  return events
}

/**
 * Get the most recent event at a given time.
 */
export function getEventAtTime(events: TimelineEvent[], time: number): TimelineEvent | null {
  let closest: TimelineEvent | null = null

  for (const event of events) {
    if (event.time <= time) {
      if (!closest || event.time > closest.time) {
        closest = event
      }
    } else {
      break
    }
  }

  return closest
}

/**
 * Get the next upcoming event after a given time.
 */
export function getNextEvent(events: TimelineEvent[], time: number): TimelineEvent | null {
  for (const event of events) {
    if (event.time > time) {
      return event
    }
  }
  return null
}
