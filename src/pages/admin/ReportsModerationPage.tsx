import { useEffect, useState } from 'react'
import { AlertTriangle, Ban, CheckCircle2, Flag, ShieldAlert, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/Badges'
import { EmptyState } from '@/components/shared/EmptyState'
import { getReports, resolveReport } from '@/services/adminService'
import { ReportItem } from '@/types'

export function ReportsModerationPage() {
  const [reports, setReports] = useState<ReportItem[]>([])
  const [tab, setTab] = useState('all')

  const load = () => getReports().then(setReports)
  useEffect(() => {
    load()
  }, [])

  const filtered = tab === 'all' ? reports : reports.filter((r) => r.status === tab)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Reports & Blocks
        </h1>
        <p className="text-sm text-text-muted">
          Handle safety complaints, pay disputes, and no-show incidents across Tamil Nadu.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Open Reports"
          value={reports.filter((r) => r.status === 'open').length}
          icon={ShieldAlert}
          tone="amber"
        />
        <StatCard
          title="Resolved"
          value={reports.filter((r) => r.status === 'resolved').length}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Total Queue"
          value={reports.length}
          icon={Flag}
          tone="navy"
        />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All ({reports.length})</TabsTrigger>
          <TabsTrigger value="open">
            Open ({reports.filter((r) => r.status === 'open').length})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Resolved ({reports.filter((r) => r.status === 'resolved').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reports in this queue"
          description="Safety reports and disputes matching this filter will appear here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((rep) => (
            <Card
              key={rep.id}
              className={`p-5 sm:p-6 space-y-4 ${
                rep.status === 'open' ? 'border-l-4 border-l-amber-500' : ''
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="uppercase">
                      {rep.targetType}
                    </Badge>
                    <h3 className="font-heading text-base font-bold text-text-main">
                      {rep.targetTitle}
                    </h3>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="text-xs text-text-muted">
                    Reported by <strong>{rep.reportedBy}</strong> · {rep.createdAt}
                  </p>
                </div>
              </div>

              <div className="rounded-control border border-border bg-surface-elevated p-4 space-y-1">
                <p className="text-xs font-bold text-danger inline-flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {rep.reason}
                </p>
                <p className="text-sm text-text-muted">{rep.details}</p>
              </div>

              {rep.status === 'open' && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={async () => {
                      await resolveReport(rep.id, 'resolved')
                      await load()
                      toast.success('Report marked as resolved')
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Resolve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.warning(`Official warning issued for "${rep.targetTitle}"`)}
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    Send Warning
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={async () => {
                      await resolveReport(rep.id, 'resolved')
                      await load()
                      toast.error(`Account/listing blocked for "${rep.targetTitle}"`)
                    }}
                  >
                    <Ban className="h-4 w-4" />
                    Ban / Remove
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      await resolveReport(rep.id, 'dismissed')
                      await load()
                      toast.info('Report dismissed')
                    }}
                  >
                    <XCircle className="h-4 w-4" />
                    Dismiss
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
