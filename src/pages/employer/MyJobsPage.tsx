import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Briefcase, CheckCircle2, Edit3, LayoutGrid, PlusCircle, Table2, Trash2, Users, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DataTable, ColumnDef } from '@/components/shared/DataTable'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/Badges'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  deleteJob,
  getEmployerJobs,
  updateJobDetails,
  updateJobStatus,
} from '@/services/jobService'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/utils'
import { Job } from '@/types'

export function MyJobsPage() {
  const navigate = useNavigate()
  const { user } = useApp()
  const employerId = user?.role === 'employer' ? user.id : ''
  const [jobs, setJobs] = useState<Job[]>([])
  const [view, setView] = useState<'table' | 'cards'>('table')
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = () => (employerId ? getEmployerJobs(employerId).then(setJobs) : Promise.resolve())
  useEffect(() => {
    void load()
  }, [employerId])

  const handleCloseToggle = async (job: Job) => {
    const next = job.status === 'closed' ? 'active' : 'closed'
    await updateJobStatus(job.id, next)
    await load()
    toast.success(next === 'closed' ? 'Job closed to new applicants' : 'Job reopened!')
  }

  const handleSaveEdit = async () => {
    if (!editingJob) return
    await updateJobDetails(editingJob.id, {
      title: editingJob.title,
      payAmount: editingJob.payAmount,
      timing: editingJob.timing,
      description: editingJob.description,
    })
    setEditingJob(null)
    await load()
    toast.success('Job listing updated!')
  }

  const columns: ColumnDef<Job>[] = [
    {
      key: 'title',
      header: 'Job Role',
      render: (j) => (
        <div>
          <p className="font-heading font-bold text-text-main">{j.title}</p>
          <p className="text-xs text-text-muted">
            {j.categoryName} · {j.timing}
          </p>
        </div>
      ),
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
      key: 'applicants',
      header: 'Applicants',
      render: (j) => <span className="font-semibold text-text-main">{j.applicantsCount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (j) => <StatusBadge status={j.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (j) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => setEditingJob(j)} aria-label="Edit job">
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleCloseToggle(j)} aria-label="Close or reopen job">
            <XCircle className="h-4 w-4 text-amber-500" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteId(j.id)} aria-label="Delete job">
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            My Job Posts ({jobs.length})
          </h1>
          <p className="text-sm text-text-muted">
            Edit shift details, close filled positions, or review applicant counts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="inline-flex rounded-control border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold ${
                view === 'table' ? 'bg-navy text-white dark:bg-teal-500 dark:text-navy-900' : 'text-text-muted'
              }`}
            >
              <Table2 className="h-4 w-4" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setView('cards')}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold ${
                view === 'cards' ? 'bg-navy text-white dark:bg-teal-500 dark:text-navy-900' : 'text-text-muted'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              Cards
            </button>
          </div>

          <Link to="/employer/post-job">
            <Button variant="accent">
              <PlusCircle className="h-4 w-4" />
              Post Job
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Listings" value={jobs.length} icon={Briefcase} tone="navy" />
        <StatCard
          title="Active Shifts"
          value={jobs.filter((j) => j.status === 'active').length}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Total Applicants"
          value={jobs.reduce((acc, j) => acc + j.applicantsCount, 0)}
          icon={Users}
          tone="teal"
        />
        <StatCard
          title="Closed / Expired"
          value={jobs.filter((j) => j.status === 'closed' || j.status === 'expired').length}
          icon={XCircle}
          tone="amber"
        />
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title="No job posts yet"
          description="Publish your first part-time shift to start receiving local student applications."
          actionLabel="Post a Job"
          onAction={() => {
            navigate('/employer/post-job')
          }}
        />
      ) : view === 'table' ? (
        <DataTable
          data={jobs}
          columns={columns}
          keyExtractor={(j) => j.id}
          searchPlaceholder="Filter your job posts..."
          filterFn={(j, q) => j.title.toLowerCase().includes(q) || j.area.toLowerCase().includes(q)}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <Card key={job.id} className="p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-text-main">{job.title}</h3>
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  {job.timing} · {job.applicantsCount} applicants
                </p>
                <p className="mt-2 font-heading text-lg font-extrabold text-teal-600 dark:text-teal-300">
                  {formatCurrency(job.payAmount, job.payPeriod)}
                </p>
              </div>
              <div className="flex items-center gap-2 border-t border-border pt-3">
                <Button variant="outline" size="sm" onClick={() => setEditingJob(job)}>
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCloseToggle(job)}>
                  {job.status === 'closed' ? 'Reopen' : 'Close'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteId(job.id)}>
                  <Trash2 className="h-4 w-4 text-danger" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog open={Boolean(editingJob)} onOpenChange={(o) => !o && setEditingJob(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Job Listing</DialogTitle>
          </DialogHeader>
          {editingJob && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">Title</label>
                <Input
                  value={editingJob.title}
                  onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-muted">Pay Amount</label>
                  <Input
                    type="number"
                    value={editingJob.payAmount}
                    onChange={(e) =>
                      setEditingJob({ ...editingJob, payAmount: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-muted">Timing</label>
                  <Input
                    value={editingJob.timing}
                    onChange={(e) => setEditingJob({ ...editingJob, timing: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">Description</label>
                <Textarea
                  rows={3}
                  value={editingJob.description}
                  onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingJob(null)}>
                  Cancel
                </Button>
                <Button variant="accent" onClick={handleSaveEdit}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Job Listing?"
        description="This will remove the job post and hide it from student search results."
        confirmLabel="Delete Job"
        onConfirm={async () => {
          if (deleteId) {
            await deleteJob(deleteId)
            await load()
            toast.success('Job listing deleted')
          }
          setDeleteId(null)
        }}
      />
    </div>
  )
}
