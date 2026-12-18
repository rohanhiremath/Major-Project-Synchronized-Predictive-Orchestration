/**
 * useKeyboardNavigation: Utility for handling keyboard navigation patterns.
 * Supports arrow key navigation, Enter/Space activation, and Escape to close.
 */

import { useCallback } from 'react'

export interface KeyboardNavigationOptions {
  onArrowUp?: () => void
  onArrowDown?: () => void
  onArrowLeft?: () => void
  onArrowRight?: () => void
  onEnter?: () => void
  onSpace?: () => void
  onEscape?: () => void
}

export function useKeyboardNavigation(options: KeyboardNavigationOptions) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (options.onArrowUp) {
            e.preventDefault()
            options.onArrowUp()
          }
          break
        case 'ArrowDown':
          if (options.onArrowDown) {
            e.preventDefault()
            options.onArrowDown()
          }
          break
        case 'ArrowLeft':
          if (options.onArrowLeft) {
            e.preventDefault()
            options.onArrowLeft()
          }
          break
        case 'ArrowRight':
          if (options.onArrowRight) {
            e.preventDefault()
            options.onArrowRight()
          }
          break
        case 'Enter':
          if (options.onEnter) {
            e.preventDefault()
            options.onEnter()
          }
          break
        case ' ':
          if (options.onSpace) {
            e.preventDefault()
            options.onSpace()
          }
          break
        case 'Escape':
          if (options.onEscape) {
            e.preventDefault()
            options.onEscape()
          }
          break
      }
    },
    [options],
  )

  return { handleKeyDown }
}
