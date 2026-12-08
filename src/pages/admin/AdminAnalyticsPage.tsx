import { useEffect, useMemo, useState } from 'react'
import { Briefcase, CheckCircle2, Download, IndianRupee, Users } from 'lucide-react'
import { toast } from 'sonner'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatCard } from '@/components/shared/StatCard'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { JOB_CATEGORY_PRESETS } from '@/lib/constants'
import {
  getAllApplicationsForAdmin,
  getAllEmployers,
  getAllStudents,
} from '@/services/adminService'
import { getAllJobsForAdmin } from '@/services/jobService'
import { Application, Employer, Job, Student } from '@/types'

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function AdminAnalyticsPage() {
  const [range, setRange] = useState<'6m' | '3m'>('6m')
  const [students, setStudents] = useState<Student[]>([])
  const [employers, setEmployers] = useState<Employer[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [apps, setApps] = useState<Application[]>([])

  useEffect(() => {
    getAllStudents().then(setStudents)
    getAllEmployers().then(setEmployers)
    getAllJobsForAdmin().then(setJobs)
    getAllApplicationsForAdmin().then(setApps)
  }, [])

  const monthlyGrowth = useMemo(() => {
    const map = new Map(
      MONTHS.map((m) => [m, { month: m, students: 0, employers: 0, jobs: 0, hires: 0 }])
    )
    const bucket = (iso?: string) => {
      if (!iso) return 'Dec'
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return 'Dec'
      const label = d.toLocaleString('en-US', { month: 'short' })
      return map.has(label) ? label : 'Dec'
    }
    students.forEach((s) => {
      map.get(bucket(s.joinedAt))!.students += 1
    })
    employers.forEach((e) => {
      map.get(bucket(e.joinedAt))!.employers += 1
    })
    jobs.forEach((j) => {
      map.get(bucket(j.postedAt))!.jobs += 1
    })
    apps
      .filter((a) => a.status === 'accepted')
      .forEach((a) => {
        map.get(bucket(a.appliedAt))!.hires += 1
      })
    return Array.from(map.values())
  }, [students, employers, jobs, apps])

  const categoryBreakdown = useMemo(() => {
    return JOB_CATEGORY_PRESETS.map((cat) => {
      const catJobs = jobs.filter(
        (j) =>
          j.categoryId === cat.id ||
          j.categoryName.toLowerCase() === cat.name.toLowerCase()
      )
      const catJobIds = new Set(catJobs.map((j) => j.id))
      const hires = apps.filter((a) => a.status === 'accepted' && catJobIds.has(a.jobId)).length
      return {
        name: cat.name.split(' ')[0],
        jobs: catJobs.length,
        hires,
      }
    })
  }, [jobs, apps])

  const acceptedCount = apps.filter((a) => a.status === 'accepted').length
  const fillRate = jobs.length > 0 ? Math.min(100, Math.round((acceptedCount / jobs.length) * 100)) : 0
  const avgPay =
    jobs.length > 0
      ? Math.round(jobs.reduce((sum, j) => sum + Number(j.payAmount || 0), 0) / jobs.length)
      : 0

  const growthSlice = range === '3m' ? monthlyGrowth.slice(-3) : monthlyGrowth

  const exportCsv = () => {
    const header = 'Month,Students,Employers,Jobs,Hires\n'
    const rows = growthSlice
      .map((r) => `${r.month},${r.students},${r.employers},${r.jobs},${r.hires}`)
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nearjob-analytics-${range}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Analytics CSV exported!')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Platform Analytics
          </h1>
          <p className="text-sm text-text-muted">
            Live acquisition, shift liquidity, and category hiring performance from Firebase.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Select value={range} onValueChange={(v) => setRange(v as '6m' | '3m')}>
            <SelectTrigger className="w-36 sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="accent" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Registered Students" value={students.length} icon={Users} tone="teal" />
        <StatCard title="Jobs Posted" value={jobs.length} icon={Briefcase} tone="navy" />
        <StatCard title="Shift Fill Rate" value={`${fillRate}%`} subtitle={`${acceptedCount} confirmed`} icon={CheckCircle2} tone="success" />
        <StatCard title="Avg Pay Rate" value={avgPay} prefix="₹" subtitle="Across Tamil Nadu" icon={IndianRupee} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-t-4 border-t-teal-500 p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-text-main mb-4">
            User Registrations Growth
          </h2>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <AreaChart data={growthSlice}>
                <defs>
                  <linearGradient id="stuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 30px rgba(11,27,58,0.08)',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="students" name="Students" stroke="#14B8A6" fill="url(#stuGrad)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="employers" name="Employers" stroke="#F59E0B" fill="transparent" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-t-4 border-t-navy dark:border-t-amber-400 p-5 sm:p-6">
          <h2 className="font-heading text-lg font-bold text-text-main mb-4">
            Category Hiring Funnel
          </h2>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 30px rgba(11,27,58,0.08)',
                  }}
                />
                <Legend />
                <Bar dataKey="jobs" name="Jobs Posted" fill="#0B1B3A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="hires" name="Confirmed Hires" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
