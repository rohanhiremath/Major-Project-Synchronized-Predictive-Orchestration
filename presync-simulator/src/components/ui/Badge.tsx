import { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export type BadgeKind = 'reactive' | 'predictive' | 'violation' | 'neutral'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  kind: BadgeKind
  label: string
}

const ICON: Record<BadgeKind, string> = {
  reactive:   '!',
  predictive: '+',
  violation:  'x',
  neutral:    '·',
}

// Colors use CSS custom properties via Tailwind tokens → work in both themes.
const STYLES: Record<BadgeKind, string> = {
  reactive:  'bg-reactive-100  text-reactive-900',
  predictive:'bg-predictive-100 text-predictive-900',
  violation: 'bg-violation-100 text-violation-700',
  neutral:   'bg-gray-100      text-gray-700',
}

export function Badge({ kind, label, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label font-medium',
        STYLES[kind],
        className,
      )}
      {...props}
    >
      <span aria-hidden="true">{ICON[kind]}</span>
      {label}
    </span>
  )
}
