import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
  noPadding?: boolean
}

/**
 * Card — design.md § Component patterns
 * bg-gray-100 / border-gray-200 resolve to CSS variables, so dark mode is free.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hoverable = false, noPadding = false, className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-card border border-gray-200 bg-gray-100 shadow-card',
        !noPadding && 'p-6',
        hoverable && 'cursor-pointer transition-shadow duration-150 hover:shadow-card-hover',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
)
Card.displayName = 'Card'

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-4', className)} {...props} />
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-h3 text-gray-950', className)} {...props} />
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('text-body text-gray-700', className)} {...props} />
}
