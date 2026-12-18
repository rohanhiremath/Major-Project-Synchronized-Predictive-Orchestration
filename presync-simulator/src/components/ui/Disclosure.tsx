import { useState, ReactNode, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface DisclosureProps extends HTMLAttributes<HTMLDivElement> {
  summary: ReactNode
  children: ReactNode
  defaultOpen?: boolean
}

export function Disclosure({ summary, children, defaultOpen = false, className, ...props }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={cn('w-full', className)} {...props}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'flex w-full items-center justify-between rounded-btn px-4 py-3',
          'bg-gray-100 text-gray-950 transition-colors duration-150 hover:bg-gray-200',
          'text-label font-medium',
          'focus-visible:outline-none focus-visible:ring-2',
        )}
      >
        <span>{summary}</span>
        <svg
          className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="mt-2 overflow-hidden rounded-btn border border-gray-200 bg-gray-50 p-4">
          {children}
        </div>
      )}
    </div>
  )
}
