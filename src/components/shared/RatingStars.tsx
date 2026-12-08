import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function RatingStars({
  rating,
  onChange,
  interactive = false,
  size = 'sm',
  showValue = false,
}: {
  rating: number
  onChange?: (val: number) => void
  interactive?: boolean
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
}) {
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5'
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating)
        if (!interactive) {
          return (
            <Star
              key={star}
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
              )}
            />
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            aria-label={`Rate ${star} out of 5`}
          >
            <Star
              className={cn(
                iconSize,
                star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
              )}
            />
          </button>
        )
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-text-main">{rating.toFixed(1)}</span>
      )}
    </div>
  )
}
