import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  PlusCircle,
  Star,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { StatCard } from '@/components/shared/StatCard'
import { StatusBadge } from '@/components/shared/Badges'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { getEmployerJobs } from '@/services/jobService'
import { getEmployerApplications } from '@/services/applicationService'
import { getEmployerById } from '@/services/profileService'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/utils'
import { Application, Employer, Job } from '@/types'

export function EmployerDashboard() {
  const { user } = useApp()
  const employerId = user?.role === 'employer' ? user.id : ''
  const [employer, setEmployer] = useState<Employer | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [apps, setApps] = useState<Application[]>([])

  useEffect(() => {
    if (!employerId) return
    getEmployerById(employerId).then(setEmployer)
    getEmployerJobs(employerId).then(setJobs)
    getEmployerApplications(employerId).then(setApps)
  }, [employerId])

  const activeJobs = jobs.filter((j) => j.status === 'active')
  const totalApplicants = jobs.reduce((sum, j) => sum + j.applicantsCount, 0)
  const pendingReviewCount = apps.filter((a) => a.status === 'applied' || a.status === 'shortlisted').length

  const weeklyPerf = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
    const activeOnDay = activeJobs.filter((j) => j.workingDays.includes(day)).length
    const applicantsOnDay = apps.filter((a) => {
      const d = new Date(a.appliedAt)
      return !Number.isNaN(d.getTime()) && ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] === day
    }).length
    return {
      day,
      views: activeOnDay * 10 + applicantsOnDay * 4,
      applicants: applicantsOnDay,
    }
  })

  return (
    <div className="space-y-6">
      {/* Branded Navy-Teal Header Banner */}
      <div className="hero-gradient relative overflow-hidden rounded-[22px] p-5 text-white shadow-card sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-teal-400/25 blur-2xl" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={employer?.logo ?? user?.avatar}
              alt={employer?.name ?? 'Employer'}
              className="h-14 w-14 rounded-2xl border-2 border-teal-400/50 object-cover shadow-soft shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-xl font-extrabold sm:text-2xl">
                  {employer?.name ?? user?.name ?? 'Third Wave Roastery'}
                </h1>
                <VerifiedBadge verified={employer?.verified ?? true} />
              </div>
              <p className="mt-0.5 text-sm text-slate-200">
                {employer?.area ?? 'Anna Nagar, Chennai'} · {pendingReviewCount} applicants awaiting review today
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/employer/applicants">
              <Button
                variant="outline"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
              >
                <Users className="h-4 w-4 text-teal-300" />
                Review Applicants
              </Button>
            </Link>
            <Link to="/employer/post-job">
              <Button variant="highlight">
                <PlusCircle className="h-4 w-4" />
                Post a Job
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Job Posts" value={activeJobs.length} subtitle={`${jobs.length} total`} icon={Briefcase} tone="teal" />
        <StatCard title="Total Applicants" value={totalApplicants} icon={Users} tone="navy" trend="+18% this week" />
        <StatCard title="Total Student Hires" value={employer?.totalHires ?? 28} icon={CheckCircle2} tone="success" />
        <StatCard
          title="Employer Rating"
          value={employer ? employer.rating.toFixed(1) : '4.8'}
          icon={Star}
          tone="amber"
          subtitle={`${employer?.reviewCount ?? 46} reviews`}
        />
      </div>

      {/* Performance Chart + Recent Applicants */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 border-t-4 border-t-teal-500 p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-text-main">
                Weekly Job Views & Applicants
              </h2>
              <p className="text-xs text-text-muted">Student engagement across your active Tamil Nadu shifts</p>
            </div>
          </div>
          <div className="h-60 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height={240} minWidth={0}>
              <AreaChart data={weeklyPerf}>
                <defs>
                  <linearGradient id="empViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94A3B8" strokeOpacity={0.25} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 30px rgba(11,27,58,0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Job Views"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  fill="url(#empViews)"
                />
                <Area
                  type="monotone"
                  dataKey="applicants"
                  name="Applicants"
                  stroke="#0B1B3A"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-w-0 border-t-4 border-t-navy dark:border-t-amber-400 p-5 sm:p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-text-main">Recent Applicants</h2>
            <Link to="/employer/applicants" className="text-xs font-bold text-teal-600 hover:underline dark:text-teal-300">
              Review All →
            </Link>
          </div>
          <div className="space-y-3">
            {apps.slice(0, 4).map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 rounded-control border border-border bg-surface-elevated p-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Avatar src={app.studentAvatar} alt={app.studentName} />
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-text-main">
                      {app.studentName}
                    </p>
                    <p className="truncate text-xs text-text-muted">{app.jobTitle}</p>
                  </div>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-col sm:flex-row gap-2 border-t border-border pt-4">
            <Link to="/employer/messages" className="flex-1">
              <Button variant="outline" size="sm" className="w-full">
                <MessageSquare className="h-3.5 w-3.5 text-teal-500" />
                Open Messages
              </Button>
            </Link>
            <Link to="/employer/profile" className="flex-1">
              <Button variant="default" size="sm" className="w-full">
                Business Profile
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* Active Job Listings Snapshot */}
      <Card className="border-t-4 border-t-emerald-500 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-main">
              Your Active Shift Listings ({activeJobs.length})
            </h2>
            <p className="text-xs text-text-muted">Live roles visible to nearby students</p>
          </div>
          <Link to="/employer/jobs" className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:underline dark:text-teal-300">
            Manage All Jobs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeJobs.slice(0, 3).map((job) => (
            <div
              key={job.id}
              className="rounded-control border border-border bg-surface-elevated p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading text-sm font-bold text-text-main line-clamp-1">
                  {job.title}
                </h3>
                <StatusBadge status={job.status} />
              </div>
              <div className="space-y-1 text-xs text-text-muted">
                <p className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-teal-500" />
                  {job.area}
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-teal-500" />
                  {job.timing}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs">
                <span className="font-heading text-base font-extrabold text-teal-600 dark:text-teal-300">
                  {formatCurrency(job.payAmount, job.payPeriod)}
                </span>
                <Link
                  to="/employer/applicants"
                  className="rounded-full bg-navy/8 px-2.5 py-1 font-bold text-navy hover:bg-navy/15 dark:bg-teal-500/15 dark:text-teal-300"
                >
                  {job.applicantsCount} applicants
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
