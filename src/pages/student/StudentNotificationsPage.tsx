import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Briefcase, CheckCheck, Clock, MessageSquare, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/adminService'
import { NotificationItem } from '@/types'

export function StudentNotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([])

  const load = () => getNotifications('student').then(setItems)
  useEffect(() => {
    load()
  }, [])

  const getIcon = (type: NotificationItem['type']) => {
    if (type === 'match') return Sparkles
    if (type === 'message') return MessageSquare
    if (type === 'application') return Briefcase
    if (type === 'reminder') return Clock
    return Bell
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Notifications
          </h1>
          <p className="text-sm text-text-muted">
            New nearby matches, application updates, and shift reminders.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            await markAllNotificationsRead('student')
            await load()
            toast.success('All notifications marked as read')
          }}
        >
          <CheckCheck className="h-4 w-4 text-teal-500" />
          Mark all read
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="New job match alerts and employer replies will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const Icon = getIcon(item.type)
            return (
              <Card
                key={item.id}
                onClick={async () => {
                  await markNotificationRead(item.id)
                  load()
                }}
                className={`flex cursor-pointer items-start justify-between gap-4 p-5 transition ${
                  !item.read ? 'border-l-4 border-l-teal-500 bg-teal-500/5' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-teal-500/12 text-teal-600 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-sm font-bold text-text-main">{item.title}</h3>
                      {!item.read && <span className="h-2 w-2 rounded-full bg-teal-500" />}
                    </div>
                    <p className="mt-1 text-sm text-text-muted">{item.description}</p>
                    {item.link && (
                      <Link
                        to={item.link}
                        className="mt-2 inline-block text-xs font-semibold text-teal-600 hover:underline dark:text-teal-300"
                      >
                        Open details →
                      </Link>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-xs text-text-muted">{item.timestamp}</span>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
