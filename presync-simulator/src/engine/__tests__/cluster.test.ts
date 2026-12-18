import { describe, it, expect } from 'vitest'
import { initialClusterState, scaleUp, scaleDown, promoteReadyPods } from '../cluster'
import { defaultConfig } from '../types'

describe('Cluster', () => {
  describe('initialClusterState', () => {
    it('creates initial state with correct N0', () => {
      const config = defaultConfig()
      const state = initialClusterState(config)

      // N0 = ceil(λ0 / (μ · u_target)) = ceil(200 / (100 · 0.6)) = ceil(3.33) = 4
      expect(state.total).toBe(4)
      expect(state.ready).toBe(4)
      expect(state.starting).toBe(0)
      expect(state.pods.length).toBe(4)

      // All pods ready at t=0
      for (const pod of state.pods) {
        expect(pod.readyAt).toBe(0)
      }
    })

    it('clamps N0 to [minReplicas, maxReplicas]', () => {
      const config = defaultConfig()
      config.baselineRps = 1 // Will give N0 < minReplicas
      let state = initialClusterState(config)
      expect(state.total).toBe(config.minReplicas)

      config.baselineRps = 10000 // Will give N0 > maxReplicas
      state = initialClusterState(config)
      expect(state.total).toBe(config.maxReplicas)
    })
  })

  describe('scaleUp', () => {
    it('adds pods with correct readyAt time', () => {
      const config = defaultConfig()
      const state = initialClusterState(config)
      const before = state.total

      scaleUp(state, 3, 100, config)

      expect(state.total).toBe(before + 3)
      expect(state.pods.length).toBe(before + 3)

      // New pods ready at t=100 + startupDelay
      for (let i = before; i < state.total; i++) {
        expect(state.pods[i].readyAt).toBe(100 + config.startupDelay)
      }
    })
  })

  describe('scaleDown', () => {
    it('removes pods, starting pods first', () => {
      const config = defaultConfig()
      const state = initialClusterState(config)

      // Add some starting pods
      scaleUp(state, 5, 50, config)
      const initialTotal = state.total

      // Scale down should remove starting pods first
      scaleDown(state, 3, config)

      expect(state.total).toBe(initialTotal - 3)
      // The pods that remain should include all the original ready pods
      // (and some of the starting ones we didn't remove yet)
      expect(state.total).toBeGreaterThan(config.minReplicas)
    })

    it('respects minReplicas', () => {
      const config = defaultConfig()
      const state = initialClusterState(config)
      const initialCount = state.total
      expect(initialCount).toBeGreaterThanOrEqual(config.minReplicas)

      // Try to scale down below minReplicas
      scaleDown(state, 100, config)

      // Should still have minReplicas
      expect(state.total).toBe(config.minReplicas)
    })
  })

  describe('promoteReadyPods', () => {
    it('marks pods as ready when readyAt <= t', () => {
      const config = defaultConfig()
      const state = initialClusterState(config)

      // Add pods that will be ready at t=135 (100 + 35... wait, default is 30)
      // Actually: 100 + config.startupDelay = 100 + 30 = 130
      scaleUp(state, 5, 100, config)

      // At t=129, they're not ready yet
      state.t = 129
      promoteReadyPods(state, 129)
      expect(state.ready).toBe(4) // Only the original ready pods (readyAt=0)
      expect(state.starting).toBe(5)

      // At t=130 (readyAt=130, so 130 <= 130 is true), they're ready
      state.t = 130
      promoteReadyPods(state, 130)
      expect(state.ready).toBe(9)
      expect(state.starting).toBe(0)
    })
  })

  describe('pod startup delay', () => {
    it('ensures pods do not appear in ready until startupDelay has passed', () => {
      const config = defaultConfig()
      config.startupDelay = 30
      const state = initialClusterState(config)

      // Add 2 pods at t=0
      scaleUp(state, 2, 0, config)
      expect(state.total).toBe(6)

      // At t=29, still starting
      promoteReadyPods(state, 29)
      expect(state.ready).toBe(4)

      // At t=30, now ready
      promoteReadyPods(state, 30)
      expect(state.ready).toBe(6)
    })
  })
})
