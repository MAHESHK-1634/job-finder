import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Star,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ApplicantCard } from '@/components/shared/ApplicantCard'
import { StatCard } from '@/components/shared/StatCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/Badges'
import {
  getEmployerApplications,
  updateApplicationStatus,
} from '@/services/applicationService'
import { getEmployerJobs } from '@/services/jobService'
import { getStudentById } from '@/services/profileService'
import { useApp } from '@/context/AppContext'
import { Application, Job, Student } from '@/types'

export function ApplicantsPage() {
  const { user } = useApp()
  const employerId = user?.role === 'employer' ? user.id : ''
  const [apps, setApps] = useState<Application[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [jobFilter, setJobFilter] = useState('all')
  const [statusTab, setStatusTab] = useState('all')
  const [drawerApp, setDrawerApp] = useState<Application | null>(null)
  const [drawerStudent, setDrawerStudent] = useState<Student | null>(null)
  const [showResumePreview, setShowResumePreview] = useState(false)

  const load = () => (employerId ? getEmployerApplications(employerId).then(setApps) : Promise.resolve())

  useEffect(() => {
    if (!employerId) return
    void load()
    getEmployerJobs(employerId).then(setJobs)
  }, [employerId])

  const openProfile = async (app: Application) => {
    setShowResumePreview(false)
    setDrawerApp(app)
    const stu = await getStudentById(app.studentId)
    setDrawerStudent(stu)
  }

  const copyContact = (label: string, value: string) => {
    navigator.clipboard?.writeText(value)
    toast.success(`${label} copied: ${value}`)
  }

  const downloadResumeSummary = (student: Student, app: Application) => {
    const content = [
      `CANDIDATE RESUME SUMMARY — NEARJOB TAMIL NADU`,
      `=============================================`,
      `Name: ${app.studentName}`,
      `Email: ${student.email}`,
      `Mobile: ${student.phone}`,
      `Location: ${student.area}`,
      `Education: ${student.college} (${student.degree}, ${student.year})`,
      `Rating: ${student.rating} ★ (${student.completedJobs} completed shifts)`,
      ``,
      `SKILLS`,
      `------`,
      Array.from(new Set([...student.skills, ...app.studentSkills])).join(', '),
      ``,
      `BIO`,
      `---`,
      student.bio,
      ``,
      `APPLIED POSITION`,
      `----------------`,
      `${app.jobTitle} (${app.paySummary} · ${app.timing})`,
      `Cover Note: ${app.coverNote}`,
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (student.resumeName || `${app.studentName.replace(/\s+/g, '_')}_Resume.txt`).replace(/\.pdf$/i, '.txt')
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Resume summary downloaded')
  }

  const handleDecision = async (id: string, status: 'accepted' | 'rejected') => {
    await updateApplicationStatus(id, status)
    await load()
    if (drawerApp?.id === id) {
      setDrawerApp((prev) => (prev ? { ...prev, status } : null))
    }
    toast.success(status === 'accepted' ? 'Applicant accepted! Shift confirmed.' : 'Application declined.')
  }

  const byJob = jobFilter === 'all' ? apps : apps.filter((a) => a.jobId === jobFilter)
  const visibleApps =
    statusTab === 'all'
      ? byJob
      : statusTab === 'pending'
        ? byJob.filter((a) => a.status === 'applied' || a.status === 'shortlisted')
        : byJob.filter((a) => a.status === statusTab)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Applicants ({visibleApps.length})
          </h1>
          <p className="text-sm text-text-muted">
            Inspect student profiles, verify skills, and confirm hires quickly.
          </p>
        </div>

        <Select value={jobFilter} onValueChange={setJobFilter}>
          <SelectTrigger className="w-full sm:w-72">
            <SelectValue placeholder="Filter by job" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Job Posts</SelectItem>
            {jobs.map((j) => (
              <SelectItem key={j.id} value={j.id}>
                {j.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Applicants" value={byJob.length} icon={Users} tone="navy" />
        <StatCard
          title="Pending Review"
          value={byJob.filter((a) => a.status === 'applied' || a.status === 'shortlisted').length}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Accepted Hires"
          value={byJob.filter((a) => a.status === 'accepted').length}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Declined"
          value={byJob.filter((a) => a.status === 'rejected').length}
          icon={XCircle}
          tone="teal"
        />
      </div>

      <Tabs value={statusTab} onValueChange={setStatusTab}>
        <TabsList>
          <TabsTrigger value="all">All ({byJob.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({byJob.filter((a) => a.status === 'applied' || a.status === 'shortlisted').length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Accepted ({byJob.filter((a) => a.status === 'accepted').length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Declined ({byJob.filter((a) => a.status === 'rejected').length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visibleApps.length === 0 ? (
        <EmptyState
          title="No applicants for this job yet"
          description="Once students apply, their profiles and skills will appear here."
        />
      ) : (
        <div className="space-y-4">
          {visibleApps.map((app) => (
            <ApplicantCard
              key={app.id}
              application={app}
              onViewProfile={openProfile}
              onAccept={(id) => handleDecision(id, 'accepted')}
              onReject={(id) => handleDecision(id, 'rejected')}
            />
          ))}
        </div>
      )}

      {/* Student Full Application Details Drawer */}
      <Drawer
        open={Boolean(drawerApp)}
        onOpenChange={(o) => {
          if (!o) {
            setDrawerApp(null)
            setShowResumePreview(false)
          }
        }}
      >
        <DrawerContent side="right" className="w-full max-w-lg overflow-y-auto space-y-5 p-4 sm:p-6">
          {drawerApp && (() => {
            const combinedSkills = Array.from(
              new Set([...(drawerStudent?.skills ?? []), ...drawerApp.studentSkills])
            )
            return (
              <>
                {/* Candidate Header */}
                <div className="flex items-start gap-4 pt-1">
                  <Avatar
                    src={drawerApp.studentAvatar}
                    alt={drawerApp.studentName}
                    className="h-16 w-16 shrink-0 ring-2 ring-teal-500/20"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-xl font-bold text-text-main">
                        {drawerApp.studentName}
                      </h2>
                      <StatusBadge status={drawerApp.status} />
                    </div>
                    <p className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-teal-500" />
                      <span>
                        {drawerStudent
                          ? `${drawerStudent.college} · ${drawerStudent.year} ${drawerStudent.degree}`
                          : drawerApp.studentCollege}
                      </span>
                    </p>
                    {drawerStudent && (
                      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-text-muted">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {drawerStudent.rating.toFixed(1)} rating
                        </span>
                        <span>· {drawerStudent.completedJobs} completed shifts</span>
                        <span>· Member since {drawerStudent.joinedAt}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Full Contact Details */}
                {drawerStudent && (
                  <div className="rounded-control border border-border bg-surface-elevated p-4 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                      Applicant Contact & Location Details
                    </p>
                    <div className="grid gap-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 border border-border">
                        <a
                          href={`tel:${drawerStudent.phone}`}
                          className="inline-flex items-center gap-2 font-semibold text-text-main hover:text-teal-600 transition min-w-0"
                        >
                          <Phone className="h-4 w-4 shrink-0 text-teal-500" />
                          <span className="truncate">{drawerStudent.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => copyContact('Mobile number', drawerStudent.phone)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-text-muted hover:bg-surface-elevated hover:text-text-main"
                          aria-label="Copy phone number"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 border border-border">
                        <a
                          href={`mailto:${drawerStudent.email}`}
                          className="inline-flex items-center gap-2 font-semibold text-text-main hover:text-teal-600 transition min-w-0"
                        >
                          <Mail className="h-4 w-4 shrink-0 text-teal-500" />
                          <span className="truncate">{drawerStudent.email}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => copyContact('Email address', drawerStudent.email)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-text-muted hover:bg-surface-elevated hover:text-text-main"
                          aria-label="Copy email address"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </button>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg bg-surface px-3 py-2 border border-border text-xs text-text-muted">
                        <MapPin className="h-4 w-4 shrink-0 text-teal-500" />
                        <span className="font-medium text-text-main">{drawerStudent.area}</span>
                        <span>(Tamil Nadu)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bio */}
                {drawerStudent?.bio && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      About Candidate
                    </p>
                    <p className="text-sm leading-relaxed text-text-main">{drawerStudent.bio}</p>
                  </div>
                )}

                {/* Skills */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                    Verified Skills ({combinedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {combinedSkills.map((s) => (
                      <Badge key={s} variant="teal">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Resume Section */}
                {drawerStudent && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Resume / CV
                    </p>
                    {drawerStudent.resumeName ? (
                      <div className="rounded-control border border-teal-500/30 bg-teal-500/[0.06] p-3.5 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-300">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-text-main">
                                {drawerStudent.resumeName}
                              </p>
                              <p className="text-[11px] text-text-muted">Uploaded PDF Resume</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 bg-surface text-xs"
                              onClick={() => setShowResumePreview((p) => !p)}
                            >
                              {showResumePreview ? 'Hide' : 'Preview'}
                            </Button>
                            <Button
                              type="button"
                              variant="accent"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => downloadResumeSummary(drawerStudent, drawerApp)}
                            >
                              <Download className="h-3.5 w-3.5" />
                              Save
                            </Button>
                          </div>
                        </div>

                        {showResumePreview && (
                          <div className="rounded-lg border border-border bg-surface p-3.5 text-xs space-y-2 text-text-muted">
                            <p className="font-heading text-sm font-bold text-text-main">
                              {drawerApp.studentName} — Resume Snapshot
                            </p>
                            <p>
                              <strong className="text-text-main">Education:</strong>{' '}
                              {drawerStudent.college} ({drawerStudent.degree}, {drawerStudent.year})
                            </p>
                            <p>
                              <strong className="text-text-main">Contact:</strong>{' '}
                              {drawerStudent.phone} · {drawerStudent.email}
                            </p>
                            <p>
                              <strong className="text-text-main">Experience:</strong>{' '}
                              {drawerStudent.completedJobs} completed local part-time shifts ({drawerStudent.rating.toFixed(1)} ★)
                            </p>
                            <p>
                              <strong className="text-text-main">Key Skills:</strong>{' '}
                              {combinedSkills.join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 rounded-control border border-dashed border-border bg-surface-elevated p-3 text-xs text-text-muted">
                        <FileText className="h-4 w-4 shrink-0" />
                        No resume file uploaded (applied via NearJob profile).
                      </div>
                    )}
                  </div>
                )}

                {/* Job Application & Cover Note */}
                <div className="rounded-control border border-border bg-surface-elevated p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted">
                      <Briefcase className="h-3.5 w-3.5 text-teal-500" />
                      Application Details
                    </p>
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-300">
                      {drawerApp.paySummary}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-text-main">{drawerApp.jobTitle}</p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                    <Calendar className="h-3.5 w-3.5 text-teal-500" />
                    {drawerApp.timing} · {drawerApp.area}
                  </p>
                  <div className="border-t border-border pt-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                      Cover Note
                    </p>
                    <p className="mt-1 text-sm text-text-main">{drawerApp.coverNote}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2.5 pt-1">
                  {drawerApp.status !== 'accepted' && drawerApp.status !== 'rejected' && (
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="accent"
                        onClick={() => handleDecision(drawerApp.id, 'accepted')}
                      >
                        <Check className="h-4 w-4" />
                        Accept Hire
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleDecision(drawerApp.id, 'rejected')}
                      >
                        <X className="h-4 w-4 text-danger" />
                        Reject
                      </Button>
                    </div>
                  )}
                  <Link to="/employer/messages" className="block">
                    <Button variant="default" className="w-full">
                      <MessageSquare className="h-4 w-4 text-teal-300" />
                      Message {drawerApp.studentName.split(' ')[0]}
                    </Button>
                  </Link>
                </div>
              </>
            )
          })()}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
