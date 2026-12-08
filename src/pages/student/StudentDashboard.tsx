import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  MapPin,
  MessageSquare,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatCard } from '@/components/shared/StatCard'
import { JobCard } from '@/components/shared/JobCard'
import { StatusBadge } from '@/components/shared/Badges'
import { useApp } from '@/context/AppContext'
import { getJobs } from '@/services/jobService'
import { getStudentApplications } from '@/services/applicationService'
import { ALL_SKILLS, JOB_CATEGORY_PRESETS } from '@/lib/constants'
import { Application, Job } from '@/types'

const CATEGORY_COLORS = [
  'bg-teal-500/12 text-teal-800 border-teal-500/30 hover:bg-teal-500/20 dark:text-teal-200',
  'bg-sky-500/12 text-sky-800 border-sky-500/30 hover:bg-sky-500/20 dark:text-sky-200',
  'bg-amber-500/15 text-amber-800 border-amber-500/35 hover:bg-amber-500/25 dark:text-amber-200',
  'bg-emerald-500/12 text-emerald-800 border-emerald-500/30 hover:bg-emerald-500/20 dark:text-emerald-200',
  'bg-indigo-500/12 text-indigo-800 border-indigo-500/30 hover:bg-indigo-500/20 dark:text-indigo-200',
  'bg-rose-500/12 text-rose-800 border-rose-500/30 hover:bg-rose-500/20 dark:text-rose-200',
]

export function StudentDashboard() {
  const { user, savedJobIds, toggleSaveJob } = useApp()
  const [jobs, setJobs] = useState<Job[]>([])
  const [apps, setApps] = useState<Application[]>([])

  const studentId = user?.role === 'student' ? user.id : ''

  useEffect(() => {
    getJobs({ sortBy: 'match' }).then(setJobs)
    if (studentId) {
      getStudentApplications(studentId).then(setApps)
    } else {
      setApps([])
    }
  }, [studentId])

  const recommended = jobs.slice(0, 2)
  const urgentToday = jobs.filter((j) => j.isUrgent).slice(0, 2)
  const confirmedApps = apps.filter((a) => a.status === 'accepted')
  const activeAppsCount = apps.filter(
    (a) => a.status === 'applied' || a.status === 'shortlisted'
  ).length

  return (
    <div className="space-y-6">
      {/* Compact Branded Greeting Strip */}
      <div className="hero-gradient relative overflow-hidden rounded-[22px] p-5 text-white shadow-card sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-teal-400/25 blur-2xl" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-400/25 border border-teal-300/30 px-2.5 py-0.5 text-[11px] font-bold text-teal-100">
                <Sparkles className="h-3 w-3 text-amber-300" />
                90% Profile Match Ready
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <Zap className="h-3 w-3 fill-current" />
                {urgentToday.length} urgent shifts nearby
              </span>
            </div>
            <h1 className="font-heading text-2xl font-extrabold sm:text-[28px]">
              Welcome back, {user?.name?.split(' ')[0] ?? 'Aarav'}
            </h1>
            <p className="text-sm text-slate-200">
              Shifts around <strong>{user?.area ?? 'Anna Nagar, Chennai'}</strong> are ranked by distance and your skills across Tamil Nadu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/student/applications">
              <Button
                variant="outline"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:border-white/40"
              >
                <CheckCircle2 className="h-4 w-4 text-teal-300" />
                My Applications
              </Button>
            </Link>
            <Link to="/student/find-jobs">
              <Button variant="highlight">
                <Compass className="h-4 w-4" />
                Explore Shifts
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 4-Column Colored KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          title="Nearby Matches"
          value={jobs.length}
          subtitle="Across Tamil Nadu"
          icon={Briefcase}
          tone="teal"
        />
        <StatCard
          title="Active Applications"
          value={activeAppsCount}
          subtitle={`${apps.length} total sent`}
          icon={CheckCircle2}
          tone="navy"
        />
        <StatCard
          title="Confirmed Shifts"
          value={confirmedApps.length}
          trend="On schedule"
          icon={CalendarClock}
          tone="success"
        />
        <StatCard
          title="Saved Shortlist"
          value={savedJobIds.length}
          subtitle="Ready to apply"
          icon={Bookmark}
          tone="amber"
        />
      </div>

      {/* Main 12-Column Asymmetric Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <Tabs defaultValue="recommended" className="w-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TabsList className="bg-surface border border-border shadow-soft">
                <TabsTrigger value="recommended">
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-teal-500" />
                  Top Matches ({recommended.length})
                </TabsTrigger>
                <TabsTrigger value="urgent">
                  <Zap className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                  Urgent Today ({urgentToday.length})
                </TabsTrigger>
              </TabsList>

              <Link
                to="/student/find-jobs"
                className="inline-flex items-center gap-1 rounded-full bg-teal-500/12 px-3 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-500/20 dark:text-teal-300"
              >
                Browse all {jobs.length} jobs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <TabsContent value="recommended" className="mt-4 min-w-0">
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {recommended.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={savedJobIds.includes(job.id)}
                    onToggleSave={toggleSaveJob}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="urgent" className="mt-4 min-w-0">
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {urgentToday.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={savedJobIds.includes(job.id)}
                    onToggleSave={toggleSaveJob}
                  />
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Colored Category Shortcuts */}
          <Card className="border-t-4 border-t-navy dark:border-t-teal-500 p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="font-heading text-sm font-extrabold uppercase tracking-wider text-text-main">
                Quick Category Filters
              </h2>
              <Link to="/student/find-jobs" className="text-xs font-bold text-teal-600 hover:underline dark:text-teal-300">
                Browse All Shifts →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {JOB_CATEGORY_PRESETS.map((cat, idx) => {
                const count = jobs.filter(
                  (j) =>
                    j.categoryId === cat.id ||
                    j.categoryName.toLowerCase() === cat.name.toLowerCase()
                ).length
                return (
                  <Link
                    key={cat.id}
                    to={`/student/find-jobs?cat=${cat.id}`}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                      CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-extrabold text-navy dark:bg-black/30 dark:text-white">
                      {count}
                    </span>
                  </Link>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Right 4 Columns */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          {/* Next Confirmed Shift */}
          <Card className="border-t-4 border-t-emerald-500 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-text-main">
                Upcoming Confirmed Shift
              </h2>
              <Link
                to="/student/applications"
                className="text-xs font-semibold text-teal-600 hover:underline"
              >
                All Apps
              </Link>
            </div>

            {confirmedApps.length === 0 ? (
              <p className="text-xs text-text-muted">
                No confirmed shifts yet. Apply to a high-match opening to get started!
              </p>
            ) : (
              confirmedApps.slice(0, 2).map((app) => (
                <div
                  key={app.id}
                  className="rounded-control border border-emerald-500/25 bg-emerald-500/[0.06] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={app.employerLogo}
                        alt={app.employerName}
                        className="h-10 w-10 rounded-xl object-cover shrink-0 ring-2 ring-emerald-500/30"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-heading text-sm font-bold text-text-main">
                          {app.jobTitle}
                        </p>
                        <p className="truncate text-xs text-text-muted">{app.employerName}</p>
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted border-t border-emerald-500/20 pt-2.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-teal-600" />
                      {app.area}
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {app.paySummary}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                    {app.timing}
                  </p>
                  <div className="flex gap-2">
                    <Link to={`/student/jobs/${app.jobId}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full bg-surface">
                        Details
                      </Button>
                    </Link>
                    <Link to="/student/messages" className="flex-1">
                      <Button variant="accent" size="sm" className="w-full">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Chat
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </Card>

          {/* Application Pipeline */}
          <Card className="border-t-4 border-t-teal-500 p-5 space-y-4">
            <h2 className="font-heading text-base font-bold text-text-main">
              Application Pipeline
            </h2>
            <div className="space-y-3 text-xs">
              {[
                {
                  label: 'Accepted / Confirmed',
                  count: apps.filter((a) => a.status === 'accepted').length,
                  color: 'bg-emerald-500',
                  badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                },
                {
                  label: 'Under Review / Shortlisted',
                  count: activeAppsCount,
                  color: 'bg-teal-500',
                  badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
                },
                {
                  label: 'Closed / Rejected',
                  count: apps.filter((a) => a.status === 'rejected').length,
                  color: 'bg-amber-500',
                  badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                },
              ].map((row) => {
                const pct = apps.length ? Math.round((row.count / apps.length) * 100) : 0
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-text-muted">{row.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${row.badge}`}>
                        {row.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Skills & Profile Card */}
          <Card className="border-t-4 border-t-amber-500 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-text-main">
                Skills & Profile
              </h2>
              <Badge variant="teal">90% Complete</Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SKILLS.slice(0, 5).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-text-main"
                >
                  {skill}
                </span>
              ))}
            </div>
            <Link to="/student/profile" className="block">
              <Button variant="default" size="sm" className="w-full">
                <UserCheck className="h-3.5 w-3.5 text-teal-300" />
                Manage Profile & Resume
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
