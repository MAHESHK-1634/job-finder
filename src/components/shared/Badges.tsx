import { Badge } from '@/components/ui/badge'
import { CheckCircle2, Clock, AlertTriangle, XCircle, Star, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function VerifiedBadge({
  verified = true,
  size = 'sm',
}: {
  verified?: boolean
  size?: 'sm' | 'md'
}) {
  if (!verified) return null
  return (
    <span
      title="Verified Employer on NearJob"
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-teal-500/12 font-semibold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      )}
    >
      <ShieldCheck className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      Verified
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase()
  if (['active', 'accepted', 'verified', 'resolved'].includes(s)) {
    return (
      <Badge variant="success" className="capitalize">
        <CheckCircle2 className="h-3 w-3" />
        {status}
      </Badge>
    )
  }
  if (['pending', 'applied', 'shortlisted', 'open'].includes(s)) {
    return (
      <Badge variant="amber" className="capitalize">
        <Clock className="h-3 w-3" />
        {status}
      </Badge>
    )
  }
  if (['flagged', 'expired', 'closed', 'dismissed'].includes(s)) {
    return (
      <Badge variant="outline" className="capitalize">
        <AlertTriangle className="h-3 w-3 text-amber-500" />
        {status}
      </Badge>
    )
  }
  return (
    <Badge variant="danger" className="capitalize">
      <XCircle className="h-3 w-3" />
      {status}
    </Badge>
  )
}

export function RatingStars({
  rating,
  onChange,
  size = 'sm',
  showValue = false,
}: {
  rating: number
  onChange?: (val: number) => void
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
}) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : size === 'md' ? 'h-4 w-4' : 'h-6 w-6'
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating)
        return (
          <button
            key={star}
            type="button"
            disabled={!onChange}
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} stars`}
            className={cn(
              'transition-transform',
              onChange ? 'cursor-pointer hover:scale-110 p-0.5' : 'cursor-default'
            )}
          >
            <Star
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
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
