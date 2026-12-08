import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Clock, MapPin } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/shared/Badges'
import { EmptyState } from '@/components/shared/EmptyState'
import { getStudentApplications } from '@/services/applicationService'
import { useApp } from '@/context/AppContext'
import { formatRelativeDate } from '@/lib/utils'
import { Application } from '@/types'

export function MyApplicationsPage() {
  const { user } = useApp()
  const navigate = useNavigate()
  const [apps, setApps] = useState<Application[]>([])

  useEffect(() => {
    if (user?.role === 'student' && user.id) {
      getStudentApplications(user.id).then(setApps)
    } else {
      setApps([])
    }
  }, [user])

  const renderList = (filterFn: (a: Application) => boolean) => {
    const list = apps.filter(filterFn)
    if (list.length === 0) {
      return (
        <EmptyState
          title="No applications in this tab"
          description="Browse nearby part-time jobs and apply in 3 taps."
          actionLabel="Find Jobs"
          onAction={() => navigate('/student/find-jobs')}
        />
      )
    }

    return (
      <div className="space-y-4">
        {list.map((app) => (
          <Card key={app.id} className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <img
                  src={app.employerLogo}
                  alt={app.employerName}
                  className="h-12 w-12 rounded-2xl border border-border object-cover"
                />
                <div>
                  <Link
                    to={`/student/jobs/${app.jobId}`}
                    className="font-heading text-base font-bold text-text-main hover:text-teal-600"
                  >
                    {app.jobTitle}
                  </Link>
                  <p className="text-xs text-text-muted">
                    {app.employerName} · Applied {formatRelativeDate(app.appliedAt)}
                  </p>
                  <p className="mt-1 inline-flex flex-wrap items-center gap-2 text-xs font-medium text-teal-600 dark:text-teal-300">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {app.area}
                    </span>
                    <span>· {app.paySummary}</span>
                    <span>· {app.timing}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={app.status} />
                <Link to={`/student/jobs/${app.jobId}`}>
                  <Button variant="outline" size="sm">
                    View Shift
                  </Button>
                </Link>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-text-muted">
                Status Timeline
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {app.timeline.map((step, i) => (
                  <div
                    key={i}
                    className={`rounded-control border p-3 ${
                      step.completed
                        ? 'border-teal-500/40 bg-teal-500/8'
                        : 'border-border bg-surface-elevated/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {step.completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-500" />
                      ) : (
                        <Clock className="h-4 w-4 shrink-0 text-text-muted" />
                      )}
                      <span className="text-xs font-bold text-text-main">{step.label}</span>
                    </div>
                    <p className="mt-1 pl-6 text-[11px] text-text-muted">{step.date}</p>
                    {step.note && (
                      <p className="mt-1 pl-6 text-[11px] text-teal-700 dark:text-teal-300">
                        {step.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            My Applications
          </h1>
          <p className="text-sm text-text-muted">
            Track employer reviews, shortlists, and confirmed shifts.
          </p>
        </div>
        <Link to="/student/find-jobs">
          <Button variant="accent" size="sm">
            Apply to More Jobs
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({apps.length})</TabsTrigger>
          <TabsTrigger value="applied">
            Applied ({apps.filter((a) => a.status === 'applied' || a.status === 'shortlisted').length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Accepted ({apps.filter((a) => a.status === 'accepted').length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({apps.filter((a) => a.status === 'rejected').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">{renderList(() => true)}</TabsContent>
        <TabsContent value="applied">
          {renderList((a) => a.status === 'applied' || a.status === 'shortlisted')}
        </TabsContent>
        <TabsContent value="accepted">{renderList((a) => a.status === 'accepted')}</TabsContent>
        <TabsContent value="rejected">{renderList((a) => a.status === 'rejected')}</TabsContent>
      </Tabs>
    </div>
  )
}
