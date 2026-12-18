import {
  useState,
  useRef,
  useEffect,
  useCallback,
  ReactNode,
  KeyboardEvent,
} from 'react'
import { cn } from '@/lib/cn'

interface TooltipProps {
  children: ReactNode
  content: ReactNode
  maxWidth?: number
  placement?: 'top' | 'bottom'
}

/**
 * Tooltip — design.md § Component patterns
 * Hover delay 300 ms, focus instant, Escape dismisses.
 * Colors via CSS vars → both themes work automatically.
 */
export function Tooltip({ children, content, maxWidth = 240, placement = 'top' }: TooltipProps) {
  const [visible, setVisible] = useState(false)
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = useCallback((instant = false) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    if (instant) {
      setVisible(true)
    } else {
      hoverTimer.current = setTimeout(() => setVisible(true), 300)
    }
  }, [])

  const hide = useCallback(() => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current)
    setVisible(false)
  }, [])

  useEffect(() => () => { if (hoverTimer.current) clearTimeout(hoverTimer.current) }, [])

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => show(false)}
      onMouseLeave={hide}
      onFocus={() => show(true)}
      onBlur={hide}
      onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Escape') hide() }}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          style={{ maxWidth }}
          className={cn(
            // bg-gray-950 and text-gray-50 flip with theme via CSS vars
            'pointer-events-none absolute z-50 w-max rounded-btn px-3 py-1.5',
            'bg-gray-950 text-gray-50 text-tooltip shadow-lg',
            placement === 'top'
              ? 'bottom-full mb-2 left-1/2 -translate-x-1/2'
              : 'top-full  mt-2 left-1/2 -translate-x-1/2',
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}

interface InfoTooltipProps {
  content: ReactNode
  className?: string
}

export function InfoTooltip({ content, className }: InfoTooltipProps) {
  return (
    <Tooltip content={content}>
      <button
        type="button"
        aria-label="More information"
        className={cn(
          'inline-flex h-4 w-4 items-center justify-center rounded-full',
          'text-tooltip text-gray-400 hover:text-gray-700',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
          className,
        )}
      >
        ?
      </button>
    </Tooltip>
  )
}
