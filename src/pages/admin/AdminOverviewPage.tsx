import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Building2,
  CheckCircle2,
  FileCheck,
  Flag,
  ShieldCheck,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatCard } from '@/components/shared/StatCard'
import { JOB_CATEGORY_PRESETS } from '@/lib/constants'
import {
  getAllApplicationsForAdmin,
  getAllEmployers,
  getAllStudents,
  getReports,
} from '@/services/adminService'
import { getAllJobsForAdmin } from '@/services/jobService'
import { Application, Employer, Job, ReportItem, Student } from '@/types'

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function AdminOverviewPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [employers, setEmployers] = useState<Employer[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [apps, setApps] = useState<Application[]>([])
  const [reports, setReports] = useState<ReportItem[]>([])
  const [range, setRange] = useState<'6m' | '3m'>('6m')

  useEffect(() => {
    getAllStudents().then(setStudents)
    getAllEmployers().then(setEmployers)
    getAllJobsForAdmin().then(setJobs)
    getAllApplicationsForAdmin().then(setApps)
    getReports().then(setReports)
  }, [])

  const openReports = reports.filter((r) => r.status === 'open')
  const flaggedJobs = jobs.filter((j) => j.status === 'flagged')
  const activeJobs = jobs.filter((j) => j.status === 'active')
  const acceptedHires = apps.filter((a) => a.status === 'accepted').length

  const growthData = useMemo(() => {
    const map = new Map(
      MONTHS.map((m) => [m, { month: m, students: 0, jobs: 0, hires: 0 }])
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
    jobs.forEach((j) => {
      map.get(bucket(j.postedAt))!.jobs += 1
    })
    apps
      .filter((a) => a.status === 'accepted')
      .forEach((a) => {
        map.get(bucket(a.appliedAt))!.hires += 1
      })
    const all = Array.from(map.values())
    return range === '3m' ? all.slice(-3) : all
  }, [students, jobs, apps, range])

  const applicationStatusSplit = useMemo(() => {
    return [
      {
        name: 'Accepted',
        value: apps.filter((a) => a.status === 'accepted').length,
        color: '#22C55E',
      },
      {
        name: 'Shortlisted',
        value: apps.filter((a) => a.status === 'shortlisted').length,
        color: '#14B8A6',
      },
      {
        name: 'Applied',
        value: apps.filter((a) => a.status === 'applied').length,
        color: '#F59E0B',
      },
      {
        name: 'Rejected',
        value: apps.filter((a) => a.status === 'rejected').length,
        color: '#94A3B8',
      },
    ].filter((s) => s.value > 0)
  }, [apps])

  const categoryBreakdown = useMemo(() => {
    return JOB_CATEGORY_PRESETS.map((cat) => {
      const catJobs = jobs.filter(
        (j) =>
          j.categoryId === cat.id ||
          j.categoryName.toLowerCase() === cat.name.toLowerCase()
      )
      const catIds = new Set(catJobs.map((j) => j.id))
      return {
        name: cat.name.split(' ')[0],
        jobs: catJobs.length,
        hires: apps.filter((a) => a.status === 'accepted' && catIds.has(a.jobId)).length,
      }
    })
  }, [jobs, apps])

  const recentFeed = useMemo(() => {
    const items: { id: string; title: string; time: string; dot: string }[] = []
    jobs.slice(0, 2).forEach((j) => {
      items.push({
        id: `job-${j.id}`,
        title: `${j.employerName || 'Employer'} posted "${j.title}" (${j.area})`,
        time: j.postedAt.split('T')[0],
        dot: j.status === 'flagged' ? 'bg-rose-500' : 'bg-teal-500',
      })
    })
    apps.slice(0, 2).forEach((a) => {
      items.push({
        id: `app-${a.id}`,
        title: `${a.studentName} applied for ${a.jobTitle}`,
        time: a.appliedAt.split('T')[0],
        dot: a.status === 'accepted' ? 'bg-emerald-500' : 'bg-amber-500',
      })
    })
    return items
  }, [jobs, apps])

  return (
    <div className="space-y-6">
      {/* Branded Navy-Teal Command Center Header */}
      <div className="hero-gradient relative overflow-hidden rounded-[22px] p-5 text-white shadow-card sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Firebase Connected
              </span>
              <span className="text-xs text-slate-200">Tamil Nadu State Hub</span>
            </div>
            <h1 className="font-heading text-2xl font-extrabold sm:text-[28px]">
              Platform Control Center
            </h1>
            <p className="text-sm text-slate-200">
              Monitor growth, moderate job listings, and resolve reports across Tamil Nadu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/admin/jobs">
              <Button variant="highlight" size="sm">
                <Briefcase className="h-4 w-4" />
                {flaggedJobs.length} Flagged Jobs
              </Button>
            </Link>
            <Link to="/admin/reports">
              <Button
                variant="outline"
                size="sm"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <Flag className="h-4 w-4 text-rose-300" />
                {openReports.length} Reports
              </Button>
            </Link>
            <Link to="/admin/analytics">
              <Button variant="accent" size="sm">
                Full Analytics
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 5 Colored KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Students"
          value={students.length}
          subtitle="Registered in TN"
          icon={Users}
          tone="teal"
        />
        <StatCard
          title="Employers"
          value={employers.length}
          subtitle={`${employers.filter((e) => e.status === 'active').length} active`}
          icon={Building2}
          tone="navy"
        />
        <StatCard
          title="Active Shifts"
          value={activeJobs.length}
          subtitle={`${jobs.length} total listings`}
          icon={Briefcase}
          tone="teal"
        />
        <StatCard
          title="Applications"
          value={apps.length}
          subtitle="Live Firestore count"
          icon={FileCheck}
          tone="amber"
        />
        <StatCard
          title="Total Hires"
          value={acceptedHires}
          subtitle="Confirmed offers"
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 border-t-4 border-t-teal-500 p-5 sm:p-6 lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-text-main">
                Marketplace Growth Trajectory
              </h2>
              <p className="text-xs text-text-muted">
                Live Firestore counts of students, jobs posted, and confirmed hires
              </p>
            </div>
            <div className="inline-flex rounded-control border border-border bg-surface-elevated p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRange('3m')}
                className={`rounded-lg px-3 py-1 transition ${
                  range === '3m' ? 'bg-navy text-white dark:bg-teal-500 dark:text-navy-900' : 'text-text-muted'
                }`}
              >
                3M
              </button>
              <button
                type="button"
                onClick={() => setRange('6m')}
                className={`rounded-lg px-3 py-1 transition ${
                  range === '6m' ? 'bg-navy text-white dark:bg-teal-500 dark:text-navy-900' : 'text-text-muted'
                }`}
              >
                6M
              </button>
            </div>
          </div>
          <div className="h-60 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="adminStu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 30px rgba(11,27,58,0.08)',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="Students"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  fill="url(#adminStu)"
                />
                <Area
                  type="monotone"
                  dataKey="jobs"
                  name="Jobs Posted"
                  stroke="#0B1B3A"
                  strokeWidth={2}
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="hires"
                  name="Confirmed Hires"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-w-0 border-t-4 border-t-navy dark:border-t-sky-400 p-5 sm:p-6 lg:col-span-4">
          <h2 className="font-heading text-lg font-bold text-text-main">Application Split</h2>
          <p className="mb-3 text-xs text-text-muted">Live conversion status breakdown</p>
          {applicationStatusSplit.length === 0 ? (
            <div className="flex h-60 sm:h-72 items-center justify-center text-xs text-text-muted">
              No applications submitted yet.
            </div>
          ) : (
            <div className="h-60 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height={240} minWidth={0}>
                <PieChart>
                  <Pie
                    data={applicationStatusSplit}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                  >
                    {applicationStatusSplit.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Category Bar Chart + Inline Moderation Queue + Live Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 border-t-4 border-t-navy dark:border-t-teal-500 p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-heading text-lg font-bold text-text-main mb-1">
            Category Hiring Liquidity
          </h2>
          <p className="text-xs text-text-muted mb-4">Active listings vs confirmed hires</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="jobs" name="Jobs" fill="#0B1B3A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="hires" name="Hires" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Inline Action Queue */}
        <Card className="min-w-0 border-t-4 border-t-amber-500 p-5 sm:p-6 space-y-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-text-main">
              Action Required Queue
            </h2>
            <Badge variant="amber">{openReports.length + flaggedJobs.length} items</Badge>
          </div>

          <div className="space-y-3">
            <Link
              to="/admin/reports"
              className="flex items-center justify-between rounded-control border border-amber-500/30 bg-amber-500/[0.06] p-3.5 hover:bg-amber-500/10 transition"
            >
              <div>
                <p className="font-heading text-sm font-bold text-text-main">
                  {openReports.length} Open Reports
                </p>
                <p className="text-xs text-text-muted">Inspect user & employer safety flags</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-amber-600" />
            </Link>

            <Link
              to="/admin/jobs"
              className="flex items-center justify-between rounded-control border border-danger/30 bg-danger/10 p-3.5 hover:bg-danger/15 transition"
            >
              <div>
                <p className="font-heading text-sm font-bold text-text-main">
                  {flaggedJobs.length} Flagged Job Listings
                </p>
                <p className="text-xs text-text-muted">Review pay & policy violations</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-danger" />
            </Link>

            <Link
              to="/admin/reviews"
              className="flex items-center justify-between rounded-control border border-teal-500/30 bg-teal-500/[0.06] p-3.5 hover:bg-teal-500/10 transition"
            >
              <div>
                <p className="font-heading text-sm font-bold text-text-main">
                  Reviews Moderation Queue
                </p>
                <p className="text-xs text-text-muted">Audit student & employer feedback</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-teal-600" />
            </Link>
          </div>
        </Card>

        {/* Recent Platform Activity */}
        <Card className="min-w-0 border-t-4 border-t-emerald-500 p-5 sm:p-6 space-y-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-text-main">Recent Activity</h2>
            <Activity className="h-4 w-4 text-teal-500" />
          </div>
          {recentFeed.length === 0 ? (
            <p className="text-xs text-text-muted">
              Activity from new jobs and student applications will appear here automatically.
            </p>
          ) : (
            <div className="space-y-3.5">
              {recentFeed.map((item) => (
                <div key={item.id} className="flex items-start gap-2.5 text-xs">
                  <span className={`mt-1.5 flex h-2 w-2 shrink-0 rounded-full ${item.dot}`} />
                  <div className="min-w-0">
                    <p className="font-medium leading-snug text-text-main break-words">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-text-muted">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link to="/admin/users" className="block pt-1">
            <Button variant="default" size="sm" className="w-full">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
              Open User Directory
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  )
}
