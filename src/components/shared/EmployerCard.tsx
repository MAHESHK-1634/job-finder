import { MapPin, Users } from 'lucide-react'
import { Employer } from '@/types'
import { Card } from '@/components/ui/card'
import { VerifiedBadge } from './VerifiedBadge'
import { RatingStars } from './RatingStars'

export function EmployerCard({ employer }: { employer: Employer }) {
  return (
    <Card className="p-5">
      <div className="flex items-start gap-3.5">
        <img
          src={employer.logo}
          alt={employer.name}
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-2xl border border-border object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-heading text-base font-bold text-text-main truncate">
              {employer.name}
            </h4>
            {employer.verified && <VerifiedBadge />}
          </div>
          <p className="text-xs text-text-muted">{employer.businessType}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
            <RatingStars rating={employer.rating} showValue />
            <span>({employer.reviewCount} reviews)</span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-text-muted line-clamp-2">{employer.description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-teal-500" />
          {employer.area}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-text-main">
          <Users className="h-3.5 w-3.5 text-teal-500" />
          {employer.totalHires} student hires
        </span>
      </div>
    </Card>
  )
}
