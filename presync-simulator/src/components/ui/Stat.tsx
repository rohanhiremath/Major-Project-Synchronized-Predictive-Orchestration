import { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type StatTrend = 'up' | 'down' | 'neutral'

interface StatProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  value: string | number
  unit?: string
  description?: string
  trend?: StatTrend
  color?: 'reactive' | 'predictive' | 'violation' | 'neutral'
}

const trendIcon: Record<StatTrend, string> = { up: '↑', down: '↓', neutral: '→' }
const trendColor: Record<StatTrend, string> = {
  up:      'text-violation-700',
  down:    'text-predictive-600',
  neutral: 'text-gray-400',
}
const valueColor: Record<NonNullable<StatProps['color']>, string> = {
  reactive:  'text-reactive-600',
  predictive:'text-predictive-600',
  violation: 'text-violation-700',
  neutral:   'text-gray-950',
}

export function Stat({ label, value, unit, description, trend, color = 'neutral', className, ...props }: StatProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)} {...props}>
      <dt className="text-label text-gray-700">{label}</dt>
      <dd className="flex items-baseline gap-1">
        <span className={cn('font-mono text-h2 font-bold leading-none', valueColor[color])}>
          {value}
        </span>
        {unit && <span className="text-label text-gray-700">{unit}</span>}
        {trend && (
          <span className={cn('ml-1 text-label font-medium', trendColor[trend])} aria-hidden="true">
            {trendIcon[trend]}
          </span>
        )}
      </dd>
      {description && <p className="text-tooltip text-gray-400">{description}</p>}
    </div>
  )
}
