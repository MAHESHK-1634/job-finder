import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { JobCard } from '@/components/shared/JobCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { getJobs } from '@/services/jobService'
import { useApp } from '@/context/AppContext'
import { Job } from '@/types'

export function SavedJobsPage() {
  const { savedJobIds, toggleSaveJob } = useApp()
  const [allJobs, setAllJobs] = useState<Job[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    getJobs().then(setAllJobs)
  }, [])

  const savedJobs = allJobs.filter((j) => savedJobIds.includes(j.id))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Saved Jobs ({savedJobs.length})
        </h1>
        <p className="text-sm text-text-muted">
          Your shortlisted part-time gigs ready to apply anytime.
        </p>
      </div>

      {savedJobs.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Tap the bookmark icon on any shift to save it here for quick comparison."
          actionLabel="Explore Nearby Jobs"
          onAction={() => navigate('/student/find-jobs')}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isSaved
              onToggleSave={toggleSaveJob}
            />
          ))}
        </div>
      )}
    </div>
  )
}
