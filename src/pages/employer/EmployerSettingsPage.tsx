import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/controls'
import { getNotifications, markAllNotificationsRead } from '@/services/adminService'
import { NotificationItem } from '@/types'

export function EmployerSettingsPage() {
  const [notifs, setNotifs] = useState<NotificationItem[]>([])
  const [instantAlerts, setInstantAlerts] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(true)

  const load = () => getNotifications('employer').then(setNotifs)
  useEffect(() => {
    load()
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Notifications & Settings
        </h1>
        <p className="text-sm text-text-muted">
          Manage applicant alerts and hiring preferences.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 p-4 sm:p-6 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-text-main">Recent Alerts</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await markAllNotificationsRead('employer')
                await load()
                toast.success('All alerts marked read')
              }}
            >
              <CheckCheck className="h-4 w-4 text-teal-500" />
              Mark all read
            </Button>
          </div>
          <div className="space-y-3">
            {notifs.map((n) => (
              <div
                key={n.id}
                className={`flex items-start gap-3 rounded-control border border-border p-4 ${
                  !n.read ? 'bg-teal-500/8 border-l-4 border-l-teal-500' : 'bg-surface-elevated/50'
                }`}
              >
                <Bell className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
                <div className="flex-1">
                  <p className="font-heading text-sm font-bold text-text-main">{n.title}</p>
                  <p className="mt-0.5 text-xs text-text-muted">{n.description}</p>
                </div>
                <span className="text-[11px] text-text-muted">{n.timestamp}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 p-4 sm:p-6 space-y-5 lg:col-span-5 h-fit">
          <h2 className="font-heading text-lg font-bold text-text-main">Alert Preferences</h2>
          <div className="flex items-center justify-between rounded-control border border-border p-3.5">
            <div>
              <p className="text-sm font-semibold text-text-main">New Applicant Alerts</p>
              <p className="text-xs text-text-muted">Email alert when a student applies</p>
            </div>
            <Switch checked={instantAlerts} onCheckedChange={setInstantAlerts} />
          </div>
          <div className="flex items-center justify-between rounded-control border border-border p-3.5">
            <div>
              <p className="text-sm font-semibold text-text-main">Weekly Hiring Digest</p>
              <p className="text-xs text-text-muted">Summary of views & shortlists</p>
            </div>
            <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
          </div>
          <Button
            variant="accent"
            onClick={() => toast.success('Employer preferences saved')}
            className="w-full"
          >
            Save Preferences
          </Button>
        </Card>
      </div>
    </div>
  )
}
