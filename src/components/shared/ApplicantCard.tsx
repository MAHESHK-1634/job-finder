import { Check, Eye, GraduationCap, X } from 'lucide-react'
import { Application } from '@/types'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatusBadge } from './StatusBadge'
import { formatRelativeDate } from '@/lib/utils'

export function ApplicantCard({
  application,
  onViewProfile,
  onAccept,
  onReject,
}: {
  application: Application
  onViewProfile: (app: Application) => void
  onAccept: (id: string) => void
  onReject: (id: string) => void
}) {
  return (
    <Card className="p-5 hover:shadow-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <Avatar src={application.studentAvatar} alt={application.studentName} className="h-12 w-12" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-heading text-base font-bold text-text-main">
                {application.studentName}
              </h4>
              <StatusBadge status={application.status} />
            </div>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-text-muted">
              <GraduationCap className="h-3.5 w-3.5 text-teal-500" />
              {application.studentCollege}
            </p>
            <p className="mt-1 text-xs font-medium text-navy dark:text-teal-300">
              Applied for: {application.jobTitle} · {formatRelativeDate(application.appliedAt)}
            </p>
            <p className="mt-2 text-sm text-text-muted line-clamp-2">{application.coverNote}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {application.studentSkills.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <Button variant="outline" size="sm" onClick={() => onViewProfile(application)}>
            <Eye className="h-4 w-4" />
            Full Details
          </Button>
          {application.status !== 'accepted' && application.status !== 'rejected' && (
            <div className="flex items-center gap-2">
              <Button variant="accent" size="sm" onClick={() => onAccept(application.id)}>
                <Check className="h-4 w-4" />
                Accept
              </Button>
              <Button variant="outline" size="sm" onClick={() => onReject(application.id)}>
                <X className="h-4 w-4 text-danger" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
