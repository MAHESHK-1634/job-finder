import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function BrandLogo({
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
      <span className="relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-gradient-to-br from-navy to-teal-600 shadow-soft transition-transform duration-200 group-hover:scale-105">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-white"
        >
          <path
            d="M12 2C7.86 2 4.5 5.36 4.5 9.5C4.5 14.95 10.69 20.66 11.46 21.35C11.77 21.62 12.23 21.62 12.54 21.35C13.31 20.66 19.5 14.95 19.5 9.5C19.5 5.36 16.14 2 12 2Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="8.5" y="7" width="7" height="5" rx="1.2" fill="#14B8A6" stroke="white" strokeWidth="1.4" />
          <circle cx="17.5" cy="5.5" r="2.2" fill="#F59E0B" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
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
              'text-[10px] font-semibold uppercase tracking-wider',
              light ? 'text-teal-200' : 'text-text-muted'
            )}
          >
            Tamil Nadu
          </span>
        </span>
      )}
    </Link>
  )
}
