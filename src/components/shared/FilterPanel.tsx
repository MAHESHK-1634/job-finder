import { Briefcase, Clock, IndianRupee, MapPin, Tag, Zap } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Slider, Switch } from '@/components/ui/controls'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { JOB_CATEGORY_PRESETS, JOB_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export interface FilterState {
  location: string
  hoursWindow: string
  categoryId: string
  minPay: number
  jobType: string
  urgentOnly: boolean
}

const POPULAR_PLACES = [
  'Chennai',
  'Anna Nagar',
  'T. Nagar',
  'Adyar',
  'Velachery',
  'Coimbatore',
  'Madurai',
  'Trichy',
  'Salem',
  'Vellore',
]

const HOURS_OPTIONS = [
  { value: 'all', label: 'Any Working Hours' },
  { value: 'morning', label: 'Morning (6 AM – 12 PM)' },
  { value: 'afternoon', label: 'Afternoon (12 PM – 5 PM)' },
  { value: 'evening', label: 'Evening (5 PM – 10 PM)' },
  { value: 'flexible', label: 'Weekends / Flexible' },
]

export function FilterPanel({
  filters,
  onChange,
}: {
  filters: FilterState
  onChange: (next: FilterState) => void
  onReset?: () => void
}) {
  return (
    <div className="space-y-5">
      {/* Place / Neighborhood */}
      <div className="rounded-control border border-border bg-surface-elevated/60 p-4 space-y-3">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-main">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-300">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          Place / Neighborhood
        </label>
        <Input
          value={filters.location}
          onChange={(e) => onChange({ ...filters, location: e.target.value })}
          placeholder="Type TN place (e.g. Anna Nagar, Coimbatore, Madurai)..."
          className="bg-surface"
        />
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_PLACES.map((place) => {
            const active = filters.location.toLowerCase() === place.toLowerCase()
            return (
              <button
                key={place}
                type="button"
                onClick={() =>
                  onChange({ ...filters, location: active ? '' : place })
                }
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition-all',
                  active
                    ? 'border-teal-500 bg-teal-500 text-white shadow-soft'
                    : 'border-border bg-surface text-text-muted hover:border-teal-500/50 hover:text-text-main'
                )}
              >
                {place}
              </button>
            )
          })}
        </div>
      </div>

      {/* Working Hours */}
      <div className="rounded-control border border-border bg-surface-elevated/60 p-4 space-y-2.5">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-main">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
            <Clock className="h-3.5 w-3.5" />
          </span>
          Working Hours
        </label>
        <Select
          value={filters.hoursWindow}
          onValueChange={(val) => onChange({ ...filters, hoursWindow: val })}
        >
          <SelectTrigger className="bg-surface">
            <SelectValue placeholder="Any Working Hours" />
          </SelectTrigger>
          <SelectContent>
            {HOURS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category & Schedule */}
      <div className="rounded-control border border-border bg-surface-elevated/60 p-4 space-y-4">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-main">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy/10 text-navy dark:bg-teal-500/15 dark:text-teal-300">
              <Tag className="h-3.5 w-3.5" />
            </span>
            Category
          </label>
          <Select
            value={filters.categoryId}
            onValueChange={(val) => onChange({ ...filters, categoryId: val })}
          >
            <SelectTrigger className="bg-surface">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {JOB_CATEGORY_PRESETS.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-main">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
              <Briefcase className="h-3.5 w-3.5" />
            </span>
            Schedule / Job Type
          </label>
          <Select
            value={filters.jobType}
            onValueChange={(val) => onChange({ ...filters, jobType: val })}
          >
            <SelectTrigger className="bg-surface">
              <SelectValue placeholder="All Schedules" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Schedules</SelectItem>
              {JOB_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Minimum Pay */}
      <div className="rounded-control border border-border bg-surface-elevated/60 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-main">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <IndianRupee className="h-3.5 w-3.5" />
            </span>
            Minimum Pay
          </span>
          <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-xs font-extrabold text-teal-700 dark:text-teal-300">
            ₹{filters.minPay}+
          </span>
        </div>
        <Slider
          min={0}
          max={1000}
          step={50}
          value={[filters.minPay]}
          onValueChange={([val]) => onChange({ ...filters, minPay: val })}
        />
      </div>

      {/* Urgent Toggle */}
      <div className="flex items-center justify-between rounded-control border border-amber-500/30 bg-amber-500/[0.07] p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-navy-900">
            <Zap className="h-4 w-4 fill-current" />
          </span>
          <div>
            <p className="text-sm font-bold text-text-main">Urgent Openings</p>
            <p className="text-xs text-text-muted">Hiring immediately</p>
          </div>
        </div>
        <Switch
          checked={filters.urgentOnly}
          onCheckedChange={(val) => onChange({ ...filters, urgentOnly: val })}
          aria-label="Filter urgent jobs only"
        />
      </div>
    </div>
  )
}
