import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({
  to = '/',
  light = false,
  compact = false,
  className,
}: {
  to?: string
  light?: boolean
  compact?: boolean
  className?: string
}) {
  return (
    <Link
      to={to}
      className={cn('inline-flex items-center gap-2.5 group focus-visible:outline-none', className)}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-navy to-teal-500 text-white shadow-soft transition-transform duration-200 group-hover:scale-105">
        <MapPin className="h-5 w-5 stroke-[2.4]" />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-400" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'font-heading text-xl font-extrabold tracking-tight',
              light ? 'text-white' : 'text-navy dark:text-white'
            )}
          >
            Near<span className="text-teal-500">Job</span>
          </span>
          <span
            className={cn(
              'text-[10px] font-medium tracking-wide uppercase mt-0.5',
              light ? 'text-slate-300' : 'text-text-muted'
            )}
          >
            Tamil Nadu
          </span>
        </div>
      )}
    </Link>
  )
}
