import { useEffect, useState } from 'react'
import { Briefcase, Check, Clock, Flag, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataTable, ColumnDef } from '@/components/shared/DataTable'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/Badges'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { deleteJob, getAllJobsForAdmin, updateJobStatus } from '@/services/jobService'
import { formatCurrency } from '@/lib/utils'
import { Job } from '@/types'

export function JobModerationPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [tab, setTab] = useState('all')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = () => getAllJobsForAdmin().then(setJobs)
  useEffect(() => {
    load()
  }, [])

  const filtered = tab === 'all' ? jobs : jobs.filter((j) => j.status === tab)

  const columns: ColumnDef<Job>[] = [
    {
      key: 'title',
      header: 'Job & Employer',
      render: (j) => (
        <div>
          <p className="font-heading font-bold text-text-main">{j.title}</p>
          <p className="text-xs text-text-muted">
            {j.employerName} · {j.area}
          </p>
        </div>
      ),
    },
    {
      key: 'cat',
      header: 'Category',
      render: (j) => <span className="text-xs font-medium">{j.categoryName}</span>,
    },
    {
      key: 'pay',
      header: 'Pay',
      render: (j) => (
        <span className="font-semibold text-teal-600 dark:text-teal-300">
          {formatCurrency(j.payAmount, j.payPeriod)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (j) => <StatusBadge status={j.status} />,
    },
    {
      key: 'actions',
      header: 'Moderation',
      render: (j) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await updateJobStatus(j.id, 'active')
              await load()
              toast.success(`"${j.title}" approved`)
            }}
          >
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            Approve
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Flag listing"
            onClick={async () => {
              await updateJobStatus(j.id, 'flagged')
              await load()
              toast.warning(`"${j.title}" flagged for review`)
            }}
          >
            <Flag className="h-4 w-4 text-amber-500" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Remove listing"
            onClick={() => setDeleteId(j.id)}
          >
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Job Moderation
        </h1>
        <p className="text-sm text-text-muted">
          Review active, pending, expired, and flagged listings across the marketplace.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="All Listings" value={jobs.length} icon={Briefcase} tone="navy" />
        <StatCard
          title="Active"
          value={jobs.filter((j) => j.status === 'active').length}
          icon={Check}
          tone="success"
        />
        <StatCard
          title="Pending Review"
          value={jobs.filter((j) => j.status === 'pending').length}
          icon={Clock}
          tone="teal"
        />
        <StatCard
          title="Flagged"
          value={jobs.filter((j) => j.status === 'flagged').length}
          icon={Flag}
          tone="amber"
        />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All ({jobs.length})</TabsTrigger>
          <TabsTrigger value="active">
            Active ({jobs.filter((j) => j.status === 'active').length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({jobs.filter((j) => j.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="flagged">
            Flagged ({jobs.filter((j) => j.status === 'flagged').length})
          </TabsTrigger>
          <TabsTrigger value="expired">
            Expired ({jobs.filter((j) => j.status === 'expired').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(j) => j.id}
        searchPlaceholder="Search jobs, employers, or neighborhoods..."
        filterFn={(j, q) =>
          j.title.toLowerCase().includes(q) ||
          j.employerName.toLowerCase().includes(q) ||
          j.area.toLowerCase().includes(q)
        }
      />

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Remove Job Listing?"
        description="This removes the listing from all student feeds immediately."
        confirmLabel="Remove Job"
        onConfirm={async () => {
          if (deleteId) {
            await deleteJob(deleteId)
            await load()
            toast.success('Job listing removed by moderator')
          }
          setDeleteId(null)
        }}
      />
    </div>
  )
}
