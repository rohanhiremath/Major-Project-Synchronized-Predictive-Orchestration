/**
 * usePlayback: requestAnimationFrame-driven playback hook.
 * Synchronizes timeline playback across multiple consumers at 60fps.
 * Supports play/pause, speed control (1x, 2x, 4x), scrubbing, and restart.
 */

import { useEffect, useRef, useCallback, useState } from 'react'

export interface PlaybackState {
  currentTime: number // 0 to timelineLength - 1
  isPlaying: boolean
  speed: number // 1, 2, 4
  timelineLength: number
}

interface UsePlaybackOptions {
  timelineLength: number
  onTick?: (currentTime: number) => void
}

export function usePlayback(options: UsePlaybackOptions) {
  const { timelineLength, onTick } = options

  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const rafRef = useRef<number>()
  const lastTimeRef = useRef<number>(Date.now())

  // Main animation loop
  useEffect(() => {
    if (!isPlaying) return

    const tick = () => {
      const now = Date.now()
      const deltaMs = now - lastTimeRef.current
      lastTimeRef.current = now

      // Calculate new time (advance by deltaMs * speed / 1000 seconds)
      const deltaSeconds = (deltaMs / 1000) * speed
      setCurrentTime((prev) => {
        const next = prev + deltaSeconds
        if (next >= timelineLength) {
          // Auto-stop at end
          setIsPlaying(false)
          return timelineLength - 1
        }
        return next
      })

      rafRef.current = requestAnimationFrame(tick)
    }

    lastTimeRef.current = Date.now()
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [isPlaying, speed, timelineLength])

  // Call onTick when currentTime changes
  useEffect(() => {
    onTick?.(Math.floor(currentTime))
  }, [currentTime, onTick])

  const play = useCallback(() => {
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => {
    setIsPlaying(false)
  }, [])

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev)
  }, [])

  const restart = useCallback(() => {
    setCurrentTime(0)
    setIsPlaying(false)
  }, [])

  const seek = useCallback((time: number) => {
    const clamped = Math.max(0, Math.min(time, timelineLength - 1))
    setCurrentTime(clamped)
  }, [timelineLength])

  const setSpeedMultiplier = useCallback((multiplier: number) => {
    setSpeed(multiplier)
  }, [])

  return {
    currentTime: Math.floor(currentTime),
    isPlaying,
    speed,
    timelineLength,
    play,
    pause,
    togglePlayPause,
    restart,
    seek,
    setSpeedMultiplier,
  }
}
