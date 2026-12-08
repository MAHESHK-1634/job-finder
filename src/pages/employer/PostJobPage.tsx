import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, MapPin, Rocket, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/controls'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Stepper } from '@/components/shared/Stepper'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { ALL_SKILLS, DAYS_OF_WEEK, DEFAULT_CENTER, JOB_CATEGORY_PRESETS, JOB_TYPES, TAMIL_NADU_DISTRICTS } from '@/lib/constants'
import { cn, formatCurrency } from '@/lib/utils'
import { createJob } from '@/services/jobService'
import { useApp } from '@/context/AppContext'
import { PayPeriod } from '@/types'

const STEPS = ['Job Details', 'Pay & Timing', 'Location', 'Review & Publish']

export function PostJobPage() {
  const { user } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [publishing, setPublishing] = useState(false)

  // Step 1: Details
  const [title, setTitle] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [jobType, setJobType] = useState<string>('Evening Shift')
  const [description, setDescription] = useState('')
  const [openings, setOpenings] = useState(2)
  const [skills, setSkills] = useState<string[]>(['Barista / Cafe', 'Customer Service'])

  // Step 2: Pay & Timing
  const [payAmount, setPayAmount] = useState(230)
  const [payPeriod, setPayPeriod] = useState<PayPeriod>('hour')
  const [timing, setTiming] = useState('5:00 PM – 9:00 PM')
  const [workingDays, setWorkingDays] = useState<string[]>(['Mon', 'Wed', 'Fri', 'Sat'])
  const [startDate, setStartDate] = useState('2026-12-14')
  const [closingDate, setClosingDate] = useState('2026-12-30')
  const [isUrgent, setIsUrgent] = useState(true)

  // Step 3: Location
  const [district, setDistrict] = useState<string>('Chennai')
  const [area, setArea] = useState('Anna Nagar')
  const [address, setAddress] = useState('2nd Avenue, Anna Nagar, Chennai, Tamil Nadu')
  const [coords] = useState({ lat: DEFAULT_CENTER.lat, lng: DEFAULT_CENTER.lng })

  const matchedCategory = JOB_CATEGORY_PRESETS.find(
    (c) => c.name.toLowerCase() === categoryName.trim().toLowerCase()
  )
  const resolvedCategoryName = categoryName.trim() || 'General'

  const toggleSkill = (skill: string) => {
    setSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]))
  }

  const toggleDay = (day: string) => {
    setWorkingDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  const handlePublish = async () => {
    if (!user?.id) {
      toast.error('Please sign in as an employer before publishing a job.')
      return
    }
    if (!title.trim() || !categoryName.trim() || !district.trim() || !area.trim() || !address.trim()) {
      toast.error('Please fill in job title, category, Tamil Nadu district, place, and address.')
      return
    }
    setPublishing(true)
    await createJob({
      title,
      employerId: user.id,
      employerName: user.name || 'Local Employer',
      employerLogo:
        user?.avatar ??
        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
      employerVerified: true,
      employerRating: 4.8,
      categoryId: matchedCategory ? matchedCategory.id : 'cat-custom',
      categoryName: resolvedCategoryName,
      jobType,
      description,
      responsibilities: [
        'Deliver great customer hospitality during scheduled shift',
        'Coordinate smoothly with store lead and teammates',
      ],
      requiredSkills: skills.length > 0 ? skills : ['Customer Service'],
      payAmount,
      payPeriod,
      address,
      area: area.trim(),
      district,
      lat: coords.lat,
      lng: coords.lng,
      timing,
      workingDays,
      startDate,
      closingDate,
      openings,
      isUrgent,
      status: 'active',
    })
    setPublishing(false)
    toast.success('Job published! Nearby matching students are being notified.')
    navigate('/employer/jobs')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
          Post a Part-Time Job
        </h1>
        <p className="text-sm text-text-muted">
          Complete the 4 simple steps and watch your live student preview update in real time.
        </p>
      </div>

      <Stepper steps={STEPS} currentStep={step} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form Area */}
        <Card className="min-w-0 p-4 sm:p-6 space-y-6 lg:col-span-7">
          {step === 0 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-main">Job Title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Category</label>
                  <Input
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="e.g. Cafe & Barista, Tutoring, Retail..."
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">People Needed</label>
                  <Input
                    type="number"
                    min={1}
                    max={25}
                    value={openings}
                    onChange={(e) => setOpenings(Number(e.target.value) || 1)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-main">Shift Description</label>
                <Textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-text-main">Required Skills</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_SKILLS.slice(0, 10).map((s) => {
                    const active = skills.includes(s)
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSkill(s)}
                        className={cn(
                          'rounded-full border px-3 py-1 text-xs font-semibold transition',
                          active
                            ? 'border-teal-500 bg-teal-500 text-white'
                            : 'border-border bg-surface-elevated text-text-main'
                        )}
                      >
                        {active && <Check className="mr-1 inline h-3 w-3" />}
                        {s}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Pay Amount (₹)</label>
                  <Input
                    type="number"
                    min={100}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Pay Unit</label>
                  <Select value={payPeriod} onValueChange={(v) => setPayPeriod(v as PayPeriod)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hour">Per Hour</SelectItem>
                      <SelectItem value="shift">Per Shift</SelectItem>
                      <SelectItem value="day">Per Day</SelectItem>
                      <SelectItem value="task">Per Task</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Schedule Type</label>
                  <Select value={jobType} onValueChange={setJobType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-main">Work Timing</label>
                <Input
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  placeholder="e.g. 5:00 PM – 9:00 PM"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-text-main">Working Days</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const active = workingDays.includes(day)
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={cn(
                          'h-10 w-12 rounded-control border text-xs font-bold transition',
                          active
                            ? 'border-navy bg-navy text-white dark:border-teal-500 dark:bg-teal-500 dark:text-navy-900'
                            : 'border-border bg-surface text-text-muted'
                        )}
                      >
                        {day}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Start Date</label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Closing Date</label>
                  <Input type="date" value={closingDate} onChange={(e) => setClosingDate(e.target.value)} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-control border border-border bg-surface-elevated p-4">
                <div>
                  <p className="text-sm font-bold text-text-main">Mark as Urgent Opening</p>
                  <p className="text-xs text-text-muted">Highlights with an Amber badge to fill shifts faster</p>
                </div>
                <Switch checked={isUrgent} onCheckedChange={setIsUrgent} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">
                    District (Tamil Nadu) <span className="text-danger">*</span>
                  </label>
                  <Select value={district} onValueChange={setDistrict}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select district in Tamil Nadu" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {TAMIL_NADU_DISTRICTS.map((dist) => (
                        <SelectItem key={dist} value={dist}>
                          {dist}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">
                    Place / Locality <span className="text-danger">*</span>
                  </label>
                  <Input
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Anna Nagar, RS Puram"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-main">
                  Full Address <span className="text-danger">*</span>
                </label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="2nd Avenue, Anna Nagar, Chennai, Tamil Nadu"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-text-muted">Quick Tamil Nadu Hub Select</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { place: 'Anna Nagar', district: 'Chennai' },
                    { place: 'T. Nagar', district: 'Chennai' },
                    { place: 'RS Puram', district: 'Coimbatore' },
                    { place: 'KK Nagar', district: 'Madurai' },
                    { place: 'Thillai Nagar', district: 'Tiruchirappalli' },
                    { place: 'Fairlands', district: 'Salem' },
                  ].map((hub) => {
                    const active = area === hub.place && district === hub.district
                    return (
                      <button
                        key={`${hub.place}-${hub.district}`}
                        type="button"
                        onClick={() => {
                          setDistrict(hub.district)
                          setArea(hub.place)
                        }}
                        className={cn(
                          'rounded-full border px-3 py-1 text-xs font-semibold transition',
                          active
                            ? 'border-teal-500 bg-teal-500 text-white'
                            : 'border-border bg-surface-elevated text-text-muted hover:text-text-main'
                        )}
                      >
                        {hub.place}, {hub.district}
                      </button>
                    )
                  })}
                </div>
              </div>
              <p className="rounded-control border border-border bg-surface-elevated px-4 py-3 text-xs text-text-muted">
                Students search jobs within Tamil Nadu by place and district (e.g.,{' '}
                <strong>
                  {area || 'Place'}, {district || 'Tamil Nadu'}
                </strong>
                ), so make sure both fields are accurate.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="font-heading text-lg font-bold text-text-main">
                Review before publishing
              </h2>
              <div className="grid gap-3 rounded-control border border-border bg-surface-elevated p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-text-muted">Job Title</p>
                  <p className="font-semibold text-text-main">{title}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Category & Openings</p>
                  <p className="font-semibold text-text-main">
                    {resolvedCategoryName} · {openings} spots
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Compensation</p>
                  <p className="font-semibold text-teal-600 dark:text-teal-300">
                    {formatCurrency(payAmount, payPeriod)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Schedule</p>
                  <p className="font-semibold text-text-main">
                    {timing} ({workingDays.join(', ')})
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-text-muted">Location & Tamil Nadu District</p>
                  <p className="font-semibold text-text-main">
                    {area}, {district} District · {address}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-4">
            {step > 0 ? (
              <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button
                type="button"
                variant="accent"
                onClick={() => {
                  if (step === 2 && (!district.trim() || !area.trim() || !address.trim())) {
                    toast.error('Please select a Tamil Nadu district and enter the place & address.')
                    return
                  }
                  setStep((s) => s + 1)
                }}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" variant="shimmer" disabled={publishing} onClick={handlePublish}>
                <Rocket className="h-4 w-4" />
                {publishing ? 'Publishing...' : 'Publish Job Live'}
              </Button>
            )}
          </div>
        </Card>

        {/* Live Preview Card */}
        <div className="min-w-0 lg:col-span-5">
          <div className="sticky top-24 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Live Student Card Preview
            </p>
            <Card className="p-5 space-y-4 border-teal-500/30 shadow-card">
              <div className="flex items-start gap-3">
                <img
                  src={
                    user?.avatar ??
                    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80'
                  }
                  alt="Employer"
                  className="h-12 w-12 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-text-muted">
                      {user?.name ?? 'Third Wave Roastery & Brew'}
                    </span>
                    <VerifiedBadge />
                  </div>
                  <h3 className="font-heading text-base font-bold text-text-main">
                    {title || 'Untitled Job'}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="teal">
                  <Sparkles className="h-3 w-3" />
                  92% Match
                </Badge>
                {isUrgent && <Badge variant="amber">Urgent</Badge>}
                <Badge variant="outline">{resolvedCategoryName}</Badge>
                <Badge variant="outline">{jobType}</Badge>
              </div>

              <p className="text-sm text-text-muted line-clamp-3">{description}</p>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="inline-flex items-center gap-1 text-text-muted">
                  <MapPin className="h-3.5 w-3.5 text-teal-500" />
                  {area}, {district} · {timing}
                </span>
                <span className="font-heading text-lg font-extrabold text-navy dark:text-teal-300">
                  {formatCurrency(payAmount, payPeriod)}
                </span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
