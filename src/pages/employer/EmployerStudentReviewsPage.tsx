import { useEffect, useState } from 'react'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RatingStars } from '@/components/shared/Badges'
import { getReviews, submitReview } from '@/services/profileService'
import { getAllStudents } from '@/services/adminService'
import { useApp } from '@/context/AppContext'
import { Review, Student } from '@/types'

export function EmployerStudentReviewsPage() {
  const { user } = useApp()
  const [reviews, setReviews] = useState<Review[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [studentId, setStudentId] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    getReviews({ targetType: 'student' }).then(setReviews)
    getAllStudents().then((list) => {
      setStudents(list)
      if (list[0]) setStudentId(list[0].id)
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) {
      toast.error('Please add feedback on punctuality and performance.')
      return
    }
    const stu = students.find((s) => s.id === studentId)
    if (!stu) {
      toast.error('Please select a registered student to review.')
      return
    }
    const created = await submitReview({
      targetId: stu.id,
      targetType: 'student',
      targetName: stu.name,
      authorId: user?.id ?? '',
      authorName: user?.name ?? 'Local Employer',
      authorAvatar:
        user?.avatar ??
        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
      jobTitle: jobTitle.trim() || 'Completed Part-Time Shift',
      rating,
      comment: comment.trim(),
    })
    setReviews((prev) => [created, ...prev])
    setComment('')
    setJobTitle('')
    toast.success(`Review posted for ${stu.name}!`)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Student Reviews
        </h1>
        <p className="text-sm text-text-muted">
          Rate students after completed shifts to build trustworthy campus reputations.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 p-4 sm:p-6 lg:col-span-5 h-fit">
          <h2 className="font-heading text-lg font-bold text-text-main mb-4">Rate a Student</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Student Worker
              </label>
              <Select value={studentId} onValueChange={setStudentId}>
                <SelectTrigger>
                  <SelectValue placeholder={students.length ? 'Select a student' : 'No students registered yet'} />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.college})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Shift Title
              </label>
              <Input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Evening Barista & Counter Helper"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Rating
              </label>
              <div>
                <RatingStars rating={rating} onChange={setRating} size="lg" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Feedback
              </label>
              <Textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comment on reliability, communication, and teamwork..."
              />
            </div>

            <Button type="submit" variant="accent" className="w-full">
              <Send className="h-4 w-4" />
              Submit Review
            </Button>
          </form>
        </Card>

        <div className="min-w-0 space-y-4 lg:col-span-7">
          <h2 className="font-heading text-lg font-bold text-text-main">
            Reviews Given ({reviews.length})
          </h2>
          {reviews.map((rev) => (
            <Card key={rev.id} className="p-5 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar src={rev.authorAvatar} alt={rev.authorName} />
                  <div>
                    <p className="font-heading text-sm font-bold text-text-main">
                      For: {rev.targetName}
                    </p>
                    <p className="text-xs text-text-muted">{rev.jobTitle}</p>
                  </div>
                </div>
                <RatingStars rating={rev.rating} />
              </div>
              <p className="text-sm text-text-muted">{rev.comment}</p>
              <p className="text-[11px] text-text-muted">{rev.createdAt}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
