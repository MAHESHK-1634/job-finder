import { useEffect, useState } from 'react'
import { Check, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FileUploadBox } from '@/components/shared/FileUploadBox'
import { RatingStars } from '@/components/shared/Badges'
import { getReviews, getStudentById, updateStudentProfile } from '@/services/profileService'
import { useApp } from '@/context/AppContext'
import { ALL_SKILLS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Review, Student } from '@/types'

export function StudentProfilePage() {
  const { user, setAuthUser } = useApp()
  const studentId = user?.role === 'student' ? user.id : ''
  const [student, setStudent] = useState<Student | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!studentId) return
    getStudentById(studentId).then(setStudent)
    getReviews({ targetId: studentId, targetType: 'student' }).then(setReviews)
  }, [studentId])

  if (!student) return null

  const toggleSkill = (skill: string) => {
    const exists = student.skills.includes(skill)
    setStudent({
      ...student,
      skills: exists ? student.skills.filter((s) => s !== skill) : [...student.skills, skill],
    })
  }

  const handleSave = async () => {
    setSaving(true)
    const updated = await updateStudentProfile(student.id, student)
    setStudent(updated)
    if (user) {
      setAuthUser({ ...user, name: updated.name, area: updated.area })
    }
    setSaving(false)
    toast.success('Student profile updated!')
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Profile & Settings
          </h1>
          <p className="text-sm text-text-muted">
            Keep your education, skills, and resume current for faster employer approvals.
          </p>
        </div>
        <Button variant="accent" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Card */}
        <Card className="min-w-0 p-4 sm:p-6 space-y-5 lg:col-span-4 h-fit">
          <div className="flex items-center gap-4">
            <Avatar src={student.avatar} alt={student.name} className="h-16 w-16" />
            <div>
              <h2 className="font-heading text-lg font-bold text-text-main">{student.name}</h2>
              <p className="text-xs text-text-muted">{student.college}</p>
              <div className="mt-1.5">
                <RatingStars rating={student.rating} showValue />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-control border border-border bg-surface-elevated p-3.5 text-center">
            <div>
              <p className="font-heading text-xl font-extrabold text-text-main">
                {student.completedJobs}
              </p>
              <p className="text-[11px] text-text-muted">Jobs Completed</p>
            </div>
            <div>
              <p className="font-heading text-xl font-extrabold text-teal-600 dark:text-teal-300">
                {student.skills.length}
              </p>
              <p className="text-[11px] text-text-muted">Verified Skills</p>
            </div>
          </div>

          <FileUploadBox
            label="Resume / Student ID"
            fileName={student.resumeName}
            onFileSelect={(name) => {
              setStudent({ ...student, resumeName: name })
              toast.success(`Uploaded ${name}`)
            }}
            onClear={() => setStudent({ ...student, resumeName: undefined })}
          />
        </Card>

        {/* Editable Details */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          <Card className="p-6 space-y-4">
            <h3 className="font-heading text-lg font-bold text-text-main">Personal & Education</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">Full Name</label>
                <Input
                  value={student.name}
                  onChange={(e) => setStudent({ ...student, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">Phone Number</label>
                <Input
                  value={student.phone}
                  onChange={(e) => setStudent({ ...student, phone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">College / University</label>
                <Input
                  value={student.college}
                  onChange={(e) => setStudent({ ...student, college: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-muted">Degree & Year</label>
                <Input
                  value={`${student.degree} · ${student.year}`}
                  onChange={(e) => setStudent({ ...student, degree: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-text-muted">Neighborhood Area</label>
                <Input
                  value={student.area}
                  onChange={(e) => setStudent({ ...student, area: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-text-muted">Short Bio</label>
                <Textarea
                  rows={3}
                  value={student.bio}
                  onChange={(e) => setStudent({ ...student, bio: e.target.value })}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-heading text-lg font-bold text-text-main">Skills Tags</h3>
            <div className="flex flex-wrap gap-2">
              {ALL_SKILLS.map((skill) => {
                const active = student.skills.includes(skill)
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'border-teal-500 bg-teal-500 text-white'
                        : 'border-border bg-surface-elevated text-text-main'
                    )}
                  >
                    {active && <Check className="mr-1 inline h-3 w-3" />}
                    {skill}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-heading text-lg font-bold text-text-main">
              Reviews Received ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-text-muted">Complete your first shift to receive employer feedback.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-control border border-border bg-surface-elevated p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-heading text-sm font-bold text-text-main">{rev.authorName}</p>
                      <RatingStars rating={rev.rating} />
                    </div>
                    <p className="text-xs text-teal-600 dark:text-teal-300">{rev.jobTitle}</p>
                    <p className="mt-2 text-sm text-text-muted">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
