import { useEffect, useState } from 'react'
import { Ban, Building2, CheckCircle2, Eye, ShieldCheck, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DataTable, ColumnDef } from '@/components/shared/DataTable'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/Badges'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  deleteUser,
  getAllEmployers,
  getAllStudents,
  toggleUserStatus,
} from '@/services/adminService'
import { Employer, Student } from '@/types'

export function UserManagementPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [employers, setEmployers] = useState<Employer[]>([])
  const [inspectUser, setInspectUser] = useState<{
    type: 'student' | 'employer'
    data: Student | Employer
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'student' | 'employer'
    id: string
    name: string
  } | null>(null)

  const load = () => {
    getAllStudents().then(setStudents)
    getAllEmployers().then(setEmployers)
  }

  useEffect(() => {
    load()
  }, [])

  const suspendedCount =
    students.filter((s) => s.status === 'suspended').length +
    employers.filter((e) => e.status === 'suspended').length

  const studentCols: ColumnDef<Student>[] = [
    {
      key: 'name',
      header: 'Student',
      render: (s) => (
        <div className="flex items-center gap-3">
          <Avatar src={s.avatar} alt={s.name} />
          <div>
            <p className="font-heading font-bold text-text-main">{s.name}</p>
            <p className="text-xs text-text-muted">{s.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'college',
      header: 'College & Area',
      render: (s) => (
        <div>
          <p className="text-xs font-semibold text-text-main">{s.college}</p>
          <p className="text-xs text-text-muted">{s.area}</p>
        </div>
      ),
    },
    {
      key: 'gigs',
      header: 'Completed',
      render: (s) => <Badge variant="outline">{s.completedJobs} shifts</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInspectUser({ type: 'student', data: s })}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title={s.status === 'active' ? 'Suspend account' : 'Activate account'}
            onClick={async () => {
              await toggleUserStatus('student', s.id)
              await load()
              toast.success(`${s.name} status updated`)
            }}
          >
            {s.status === 'active' ? (
              <Ban className="h-4 w-4 text-amber-500" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Delete user"
            onClick={() => setDeleteTarget({ type: 'student', id: s.id, name: s.name })}
          >
            <Trash2 className="h-4 w-4 text-danger" />
          </Button>
        </div>
      ),
    },
  ]

  const employerCols: ColumnDef<Employer>[] = [
    {
      key: 'name',
      header: 'Employer',
      render: (e) => (
        <div className="flex items-center gap-3">
          <Avatar src={e.logo} alt={e.name} />
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-heading font-bold text-text-main">{e.name}</p>
              {e.verified && <VerifiedBadge />}
            </div>
            <p className="text-xs text-text-muted">{e.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'area',
      header: 'Area & Category',
      render: (e) => (
        <div>
          <p className="text-xs font-semibold text-text-main">{e.businessType}</p>
          <p className="text-xs text-text-muted">{e.area}</p>
        </div>
      ),
    },
    {
      key: 'hires',
      header: 'Hires',
      render: (e) => <Badge variant="outline">{e.totalHires} hires</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (e) => <StatusBadge status={e.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (e) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setInspectUser({ type: 'employer', data: e })}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title={e.status === 'active' ? 'Suspend account' : 'Activate account'}
            onClick={async () => {
              await toggleUserStatus('employer', e.id)
              await load()
              toast.success(`${e.name} status updated`)
            }}
          >
            {e.status === 'active' ? (
              <Ban className="h-4 w-4 text-amber-500" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Delete employer"
            onClick={() => setDeleteTarget({ type: 'employer', id: e.id, name: e.name })}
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
          User Directory & Access Control
        </h1>
        <p className="text-sm text-text-muted">
          Inspect student and employer profiles, toggle account status, or remove policy violators.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Students" value={students.length} icon={Users} tone="teal" />
        <StatCard title="Employers" value={employers.length} icon={Building2} tone="navy" />
        <StatCard
          title="Verified Businesses"
          value={employers.filter((e) => e.verified).length}
          icon={ShieldCheck}
          tone="success"
        />
        <StatCard title="Suspended" value={suspendedCount} icon={Ban} tone="amber" />
      </div>

      <Tabs defaultValue="students">
        <TabsList>
          <TabsTrigger value="students">Students ({students.length})</TabsTrigger>
          <TabsTrigger value="employers">Employers ({employers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="students">
          <DataTable
            data={students}
            columns={studentCols}
            keyExtractor={(s) => s.id}
            searchPlaceholder="Search students by name, college, or area..."
            filterFn={(s, q) =>
              s.name.toLowerCase().includes(q) ||
              s.college.toLowerCase().includes(q) ||
              s.area.toLowerCase().includes(q)
            }
          />
        </TabsContent>

        <TabsContent value="employers">
          <DataTable
            data={employers}
            columns={employerCols}
            keyExtractor={(e) => e.id}
            searchPlaceholder="Search employers by business or area..."
            filterFn={(e, q) =>
              e.name.toLowerCase().includes(q) ||
              e.area.toLowerCase().includes(q) ||
              e.businessType.toLowerCase().includes(q)
            }
          />
        </TabsContent>
      </Tabs>

      {/* Inspect User Modal */}
      <Dialog open={Boolean(inspectUser)} onOpenChange={(o) => !o && setInspectUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{inspectUser?.data.name}</DialogTitle>
          </DialogHeader>
          {inspectUser && (
            <div className="space-y-3 text-sm">
              <p className="text-text-muted">
                {inspectUser.data.email} · {inspectUser.data.phone}
              </p>
              <p className="text-text-muted">Area: {inspectUser.data.area}</p>
              {'college' in inspectUser.data ? (
                <>
                  <p>
                    <strong>College:</strong> {inspectUser.data.college} ({inspectUser.data.degree})
                  </p>
                  <p className="text-text-muted">{inspectUser.data.bio}</p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Business Type:</strong> {inspectUser.data.businessType}
                  </p>
                  <p>
                    <strong>Address:</strong> {inspectUser.data.address}
                  </p>
                  <p className="text-text-muted">{inspectUser.data.description}</p>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This permanently removes the account from the platform."
        confirmLabel="Delete Account"
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteUser(deleteTarget.type, deleteTarget.id)
            await load()
            toast.success(`${deleteTarget.name} removed`)
          }
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}
