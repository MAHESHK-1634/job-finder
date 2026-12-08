import { Link } from 'react-router-dom'
import { Bookmark, Clock, MapPin, Sparkles, Users, Zap } from 'lucide-react'
import { Job } from '@/types'
import { cn, formatCurrency } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { VerifiedBadge } from './VerifiedBadge'

export function JobCard({
  job,
  isSaved = false,
  onToggleSave,
  detailLink,
  compact = false,
}: {
  job: Job
  isSaved?: boolean
  onToggleSave?: (jobId: string) => void
  detailLink?: string
  compact?: boolean
}) {
  const href = detailLink ?? `/student/jobs/${job.id}`

  return (
    <Card className="group relative flex w-full min-w-0 flex-col justify-between overflow-hidden p-4 sm:p-5 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-card">
      <div className="min-w-0">
        {/* Top Row: Logo + Title + Save */}
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <img
              src={job.employerLogo}
              alt={job.employerName}
              loading="lazy"
              className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl border border-border object-cover shadow-soft transition-transform duration-300 group-hover:scale-105"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="truncate text-xs font-medium text-text-muted max-w-full">
                  {job.employerName}
                </span>
                {job.employerVerified && <VerifiedBadge label="Verified" />}
              </div>
              <Link
                to={href}
                className="mt-0.5 block font-heading text-sm sm:text-base font-bold text-text-main line-clamp-2 break-words hover:text-teal-600 dark:hover:text-teal-300"
              >
                {job.title}
              </Link>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors',
                isSaved
                  ? 'border-teal-500 bg-teal-500/12 text-teal-600 dark:text-teal-300'
                  : 'border-border text-text-muted hover:border-teal-500/40 hover:text-text-main'
              )}
            >
              <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} />
            </button>
          )}
        </div>

        {/* Badges row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <Badge variant="teal" className="gap-1">
            <Sparkles className="h-3 w-3" />
            {job.matchScore}% Match
          </Badge>
          {job.isUrgent && (
            <Badge variant="amber" className="gap-1">
              <Zap className="h-3 w-3 fill-current" />
              Urgent
            </Badge>
          )}
          <Badge variant="outline">{job.categoryName}</Badge>
          <Badge variant="outline">{job.jobType}</Badge>
        </div>

        {/* Key Metadata */}
        {!compact && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 sm:gap-y-2 gap-x-3 text-xs text-text-muted">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-500" />
              <span className="truncate font-medium text-text-main">
                {job.area}
              </span>
            </div>
            <div className="flex items-center gap-1.5 truncate">
              <Clock className="h-3.5 w-3.5 shrink-0 text-teal-500" />
              <span className="truncate">{job.timing}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-teal-500" />
              <span>{job.openings} {job.openings === 1 ? 'opening' : 'openings'}</span>
            </div>
            <div className="truncate">
              {job.workingDays.slice(0, 4).join(', ')}
              {job.workingDays.length > 4 ? ` +${job.workingDays.length - 4}` : ''}
            </div>
          </div>
        )}
      </div>

      {/* Footer: Pay + CTA */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-text-muted">Compensation</p>
          <p className="font-heading text-lg font-extrabold text-navy dark:text-teal-300">
            {formatCurrency(job.payAmount, job.payPeriod)}
          </p>
        </div>
        <Link to={href}>
          <Button variant="accent" size="sm" className="min-h-[40px] px-4">
            View & Apply
          </Button>
        </Link>
      </div>
    </Card>
  )
}
