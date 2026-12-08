import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { RatingStars } from '@/components/shared/RatingStars'
import { JobCard } from '@/components/shared/JobCard'
import { getJobById, getSimilarJobs } from '@/services/jobService'
import { applyToJob, reportJob } from '@/services/applicationService'
import { useApp } from '@/context/AppContext'
import { formatCurrency } from '@/lib/utils'
import { Job } from '@/types'

export function JobDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, savedJobIds, toggleSaveJob } = useApp()

  const [job, setJob] = useState<Job | undefined>()
  const [similar, setSimilar] = useState<Job[]>([])
  const [applyOpen, setApplyOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    if (!id) return
    getJobById(id).then((found) => {
      setJob(found)
      if (found) getSimilarJobs(found).then(setSimilar)
    })
  }, [id])

  if (!job) {
    return (
      <div className="py-16 text-center">
        <p className="text-text-muted">Loading shift details...</p>
      </div>
    )
  }

  const isSaved = savedJobIds.includes(job.id)

  const handleApply = async () => {
    if (!user?.id) {
      toast.info('Please sign in as a student to apply for this shift.')
      navigate('/login')
      return
    }
    await applyToJob(
      job.id,
      user.id,
      coverNote.trim() || 'Available during these shift hours and live nearby!'
    )
    setHasApplied(true)
    setApplyOpen(false)
    toast.success('Application sent! Track progress in My Applications.')
  }

  const handleReport = async () => {
    await reportJob(
      job.id,
      user?.name ?? 'Student',
      reportReason || 'Listing concern',
      reportDetails || 'Reported from job details page'
    )
    setReportOpen(false)
    setReportReason('')
    setReportDetails('')
    toast.success('Report submitted to NearJob moderation team.')
  }

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-muted hover:text-text-main"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </button>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <img
                  src={job.employerLogo}
                  alt={job.employerName}
                  className="h-16 w-16 rounded-2xl border border-border object-cover shadow-soft"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-text-muted">{job.employerName}</span>
                    {job.employerVerified && <VerifiedBadge />}
                  </div>
                  <h1 className="mt-1 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
                    {job.title}
                  </h1>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Badge variant="teal">
                      <Sparkles className="h-3 w-3" />
                      {job.matchScore}% Match
                    </Badge>
                    {job.isUrgent && (
                      <Badge variant="amber">
                        <Zap className="h-3 w-3 fill-current" />
                        Urgent
                      </Badge>
                    )}
                    <Badge variant="outline">{job.categoryName}</Badge>
                    <Badge variant="outline">{job.jobType}</Badge>
                  </div>
                </div>
              </div>

              <div className="sm:text-right">
                <p className="text-xs uppercase tracking-wider text-text-muted">Pay</p>
                <p className="font-heading text-2xl font-extrabold text-teal-600 dark:text-teal-300">
                  {formatCurrency(job.payAmount, job.payPeriod)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 rounded-control border border-border bg-surface-elevated p-4 md:grid-cols-4 text-xs">
              <div>
                <p className="text-text-muted">Timing</p>
                <p className="mt-1 font-semibold text-text-main inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-teal-500" />
                  {job.timing}
                </p>
              </div>
              <div>
                <p className="text-text-muted">Days</p>
                <p className="mt-1 font-semibold text-text-main inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-teal-500" />
                  {job.workingDays.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-text-muted">Distance</p>
                <p className="mt-1 font-semibold text-text-main inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-teal-500" />
                  {job.distanceKm} km ({job.area})
                </p>
              </div>
              <div>
                <p className="text-text-muted">Openings</p>
                <p className="mt-1 font-semibold text-text-main inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-teal-500" />
                  {job.openings} positions
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-text-main">About this shift</h2>
              <p className="text-sm leading-relaxed text-text-muted">{job.description}</p>
            </div>

            <div className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-text-main">Key Responsibilities</h2>
              <ul className="space-y-2">
                {job.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-text-main">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-text-main">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="teal">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="font-heading text-lg font-bold text-text-main">Work Location</h2>
              <div className="flex items-start gap-3 rounded-control border border-border bg-surface-elevated p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-teal-500" />
                <div>
                  <p className="text-sm font-semibold text-text-main">{job.area}</p>
                  <p className="text-sm text-text-muted">{job.address}</p>
                  <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-300">
                    Approx. {job.distanceKm} km from campus hub
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Action Sidebar */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          <Card className="p-6 space-y-4 sticky top-24">
            <Button
              variant={hasApplied ? 'outline' : 'shimmer'}
              size="lg"
              disabled={hasApplied}
              onClick={() => setApplyOpen(true)}
              className="w-full"
            >
              {hasApplied ? 'Application Sent ✓' : 'Apply Now'}
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => toggleSaveJob(job.id)}>
                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-teal-500 text-teal-500' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </Button>
              <Button variant="outline" onClick={() => setReportOpen(true)}>
                <Flag className="h-4 w-4 text-danger" />
                Report
              </Button>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                About Employer
              </p>
              <div className="flex items-center gap-3">
                <img
                  src={job.employerLogo}
                  alt={job.employerName}
                  className="h-11 w-11 rounded-xl object-cover"
                />
                <div>
                  <p className="font-heading text-sm font-bold text-text-main">{job.employerName}</p>
                  <RatingStars rating={job.employerRating} showValue />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Similar Jobs */}
      {similar.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-heading text-xl font-bold text-text-main">Similar nearby shifts</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <JobCard
                key={item.id}
                job={item}
                isSaved={savedJobIds.includes(item.id)}
                onToggleSave={toggleSaveJob}
              />
            ))}
          </div>
        </section>
      )}

      {/* Apply Modal */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to {job.title}</DialogTitle>
            <DialogDescription>
              Share a short note about your class schedule and why you’re a great fit for{' '}
              {job.employerName}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Hi! My classes finish at 3:30 PM and I live 10 mins away..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setApplyOpen(false)}>
                Cancel
              </Button>
              <Button variant="accent" onClick={handleApply}>
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Modal */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Job Listing</DialogTitle>
            <DialogDescription>
              Help keep NearJob safe. Tell us what looks suspicious or inaccurate.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Reason (e.g., Unclear pay, wrong location)"
            />
            <Textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Optional details for our moderation team..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleReport}>
                Submit Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
