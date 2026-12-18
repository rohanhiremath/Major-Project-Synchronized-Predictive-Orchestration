import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  hint?: string
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  ({ label, value, min, max, step = 1, unit = '', onChange, hint: _hint, className, id, ...props }, ref) => {
    const inputId = id ?? `slider-${label.replace(/\s+/g, '-').toLowerCase()}`
    const pct = ((value - min) / (max - min)) * 100

    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <div className="flex items-center justify-between">
          <label htmlFor={inputId} className="text-label text-gray-950">
            {label}
          </label>
          <span className="font-mono text-label text-gray-700" aria-live="polite">
            {value}{unit}
          </span>
        </div>

        <div className="relative flex h-5 items-center">
          {/* Filled track portion */}
          <div
            className="pointer-events-none absolute left-0 h-1.5 rounded-full bg-predictive-600"
            style={{ width: `${pct}%` }}
            aria-hidden="true"
          />
          <input
            ref={ref}
            id={inputId}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={cn(
              'w-full h-1.5 cursor-pointer appearance-none rounded-full bg-gray-200',
              '[&::-webkit-slider-thumb]:appearance-none',
              '[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4',
              '[&::-webkit-slider-thumb]:rounded-full',
              '[&::-webkit-slider-thumb]:bg-predictive-600',
              '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white',
              '[&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4',
              '[&::-moz-range-thumb]:rounded-full',
              '[&::-moz-range-thumb]:bg-predictive-600',
              '[&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
              props.disabled && 'cursor-not-allowed opacity-50',
            )}
            {...props}
          />
        </div>

        <div className="flex justify-between text-tooltip text-gray-400">
          <span>{min}{unit}</span>
          <span>{max}{unit}</span>
        </div>
      </div>
    )
  },
)
Slider.displayName = 'Slider'
