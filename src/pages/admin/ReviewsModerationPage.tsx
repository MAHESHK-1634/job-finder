import { useEffect, useState } from 'react'
import { AlertTriangle, MessageSquare, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatCard } from '@/components/shared/StatCard'
import { RatingStars } from '@/components/shared/Badges'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { deleteReview } from '@/services/adminService'
import { getReviews } from '@/services/profileService'
import { Review } from '@/types'

export function ReviewsModerationPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [tab, setTab] = useState('all')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = () => getReviews().then(setReviews)
  useEffect(() => {
    load()
  }, [])

  const reportedCount = reviews.filter((r) => r.isReported).length
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0'
  const filtered = tab === 'reported' ? reviews.filter((r) => r.isReported) : reviews

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Reviews Moderation
        </h1>
        <p className="text-sm text-text-muted">
          Inspect disputed or reported feedback and remove policy-violating reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard title="Total Reviews" value={reviews.length} icon={MessageSquare} tone="navy" />
        <StatCard title="Reported" value={reportedCount} icon={AlertTriangle} tone="amber" />
        <StatCard title="Average Rating" value={avgRating} icon={Star} tone="teal" />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All Reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="reported">Reported ({reportedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reviews in this queue"
          description="Reported feedback needing moderation will show up here."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((rev) => (
            <Card
              key={rev.id}
              className={`p-5 space-y-3 ${rev.isReported ? 'border-l-4 border-l-amber-500 bg-amber-500/5' : ''}`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-3">
                  <Avatar src={rev.authorAvatar} alt={rev.authorName} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-heading text-sm font-bold text-text-main">{rev.authorName}</p>
                      <span className="text-xs text-text-muted">→ {rev.targetName}</span>
                      {rev.isReported && (
                        <Badge variant="amber">
                          <AlertTriangle className="h-3 w-3" />
                          Reported
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">
                      {rev.jobTitle} · {rev.createdAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <RatingStars rating={rev.rating} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteId(rev.id)}
                    aria-label="Delete review"
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-text-muted">{rev.comment}</p>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Remove Review?"
        description="This review will be permanently removed from public profiles."
        confirmLabel="Remove Review"
        onConfirm={async () => {
          if (deleteId) {
            await deleteReview(deleteId)
            await load()
            toast.success('Review removed by moderator')
          }
          setDeleteId(null)
        }}
      />
    </div>
  )
}
