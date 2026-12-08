import { useEffect, useState } from 'react'
import { FileCheck, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { StatusBadge } from '@/components/shared/Badges'
import { FileUploadBox } from '@/components/shared/FileUploadBox'
import { getEmployerById, updateEmployerProfile } from '@/services/profileService'
import { useApp } from '@/context/AppContext'
import { Employer } from '@/types'

export function BusinessProfilePage() {
  const { user, setAuthUser } = useApp()
  const employerId = user?.role === 'employer' ? user.id : ''
  const [employer, setEmployer] = useState<Employer | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!employerId) return
    getEmployerById(employerId).then(setEmployer)
  }, [employerId])

  if (!employer) return null

  const handleSave = async () => {
    setSaving(true)
    const updated = await updateEmployerProfile(employer.id, employer)
    setEmployer(updated)
    if (user) {
      setAuthUser({ ...user, name: updated.name, area: updated.area })
    }
    setSaving(false)
    toast.success('Business profile updated!')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Business Profile & Verification
          </h1>
          <p className="text-sm text-text-muted">
            Students see your verified badge, location, and ratings before applying.
          </p>
        </div>

        <Button variant="accent" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="min-w-0 p-4 sm:p-6 space-y-5 lg:col-span-4 h-fit">
          <div className="flex items-center gap-4">
            <img
              src={employer.logo}
              alt={employer.name}
              className="h-16 w-16 rounded-2xl border border-border object-cover"
            />
            <div>
              <h2 className="font-heading text-lg font-bold text-text-main">{employer.name}</h2>
              <p className="text-xs text-text-muted">{employer.businessType}</p>
              <div className="mt-2 flex items-center gap-2">
                <VerifiedBadge verified={employer.verified} />
                <StatusBadge status={employer.verificationStatus} />
              </div>
            </div>
          </div>

          <div className="rounded-control border border-border bg-surface-elevated p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Submitted Documents
            </p>
            {(employer.submittedDocs ?? []).map((doc) => (
              <div key={doc} className="flex items-center gap-2 text-xs font-medium text-text-main">
                <FileCheck className="h-4 w-4 text-teal-500" />
                {doc}
              </div>
            ))}
          </div>

          <FileUploadBox
            label="Upload Updated License / GST"
            onFileSelect={(name) => {
              setEmployer({
                ...employer,
                submittedDocs: [...(employer.submittedDocs ?? []), name],
              })
              toast.success(`Added ${name} to verification packet`)
            }}
          />
        </Card>

        <Card className="min-w-0 p-4 sm:p-6 space-y-5 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Business Name</label>
              <Input
                value={employer.name}
                onChange={(e) => setEmployer({ ...employer, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Category / Type</label>
              <Input
                value={employer.businessType}
                onChange={(e) => setEmployer({ ...employer, businessType: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Contact Email</label>
              <Input
                value={employer.email}
                onChange={(e) => setEmployer({ ...employer, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Phone Number</label>
              <Input
                value={employer.phone}
                onChange={(e) => setEmployer({ ...employer, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Neighborhood Area</label>
              <Input
                value={employer.area}
                onChange={(e) => setEmployer({ ...employer, area: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted">Street Address</label>
              <Input
                value={employer.address}
                onChange={(e) => setEmployer({ ...employer, address: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-text-muted">About Your Business</label>
              <Textarea
                rows={3}
                value={employer.description}
                onChange={(e) => setEmployer({ ...employer, description: e.target.value })}
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
