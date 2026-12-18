import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
}

/**
 * Button — design.md § Component patterns
 * All colors reference CSS custom properties, so dark mode works automatically.
 * Minimum touch target 44 × 44 px (h-11 / h-12).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props },
    ref,
  ) => {
    const isDisabled = disabled ?? loading

    const base =
      'inline-flex items-center justify-center gap-2 font-medium rounded-btn ' +
      'transition-colors duration-150 select-none ' +
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
      'disabled:cursor-not-allowed'

    const variants: Record<ButtonVariant, string> = {
      primary:
        'bg-predictive-600 text-white hover:bg-predictive-900 ' +
        'disabled:bg-gray-200 disabled:text-gray-400',
      secondary:
        'bg-transparent border border-gray-200 text-gray-700 ' +
        'hover:bg-gray-100 disabled:text-gray-400',
      ghost:
        'bg-transparent text-gray-700 hover:bg-gray-100 disabled:text-gray-400',
    }

    const sizes: Record<ButtonSize, string> = {
      sm: 'h-9 min-w-[2.25rem] px-3 text-sm',
      md: 'h-11 min-w-[2.75rem] px-4 text-base',
      lg: 'h-12 min-w-[3rem]    px-6 text-base',
    }

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        )}
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'
