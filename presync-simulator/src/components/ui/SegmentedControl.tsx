import { cn } from '@/lib/cn'

interface Segment<T extends string | number> {
  value: T
  label: string
  ariaLabel?: string
}

interface SegmentedControlProps<T extends string | number> {
  segments: Segment<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
  size?: 'sm' | 'md'
}

export function SegmentedControl<T extends string | number>({
  segments, value, onChange, label, className, size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex rounded-btn border border-gray-200 bg-gray-100 p-0.5',
        className,
      )}
    >
      {segments.map((seg) => {
        const selected = seg.value === value
        return (
          <button
            key={String(seg.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={seg.ariaLabel ?? seg.label}
            onClick={() => onChange(seg.value)}
            className={cn(
              'rounded-[6px] px-3 py-1.5 font-medium transition-all duration-150',
              size === 'sm' ? 'text-sm' : 'text-base',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
              selected
                ? 'bg-white text-gray-950 shadow-sm'
                : 'text-gray-700 hover:text-gray-950',
            )}
          >
            {seg.label}
          </button>
        )
      })}
    </div>
  )
}
