import { BadgeCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

export function VerifiedBadge({
  verified = true,
  label = 'Verified',
  size = 'sm',
  className,
}: {
  verified?: boolean
  label?: string
  size?: 'sm' | 'md'
  className?: string
}) {
  if (!verified) return null
  return (
    <span
      title="Verified local business on NearJob"
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-teal-500/12 font-semibold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      <BadgeCheck className={cn(size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4', 'text-teal-500 shrink-0')} />
      {label}
    </span>
  )
}
