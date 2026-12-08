import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SearchBar } from '@/components/shared/SearchBar'
import { FilterPanel, FilterState } from '@/components/shared/FilterPanel'
import { JobCard } from '@/components/shared/JobCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { getJobs } from '@/services/jobService'
import { useApp } from '@/context/AppContext'
import { JOB_CATEGORY_PRESETS } from '@/lib/constants'
import { Job } from '@/types'

const DEFAULT_FILTERS: FilterState = {
  location: '',
  hoursWindow: 'all',
  categoryId: 'all',
  minPay: 0,
  jobType: 'all',
  urgentOnly: false,
}

export function FindJobsPage() {
  const [searchParams] = useSearchParams()
  const { savedJobIds, toggleSaveJob } = useApp()

  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const [filters, setFilters] = useState<FilterState>({
    ...DEFAULT_FILTERS,
    location: searchParams.get('loc') ?? '',
    categoryId: searchParams.get('cat') ?? 'all',
  })
  const [sortBy, setSortBy] = useState<'match' | 'openings' | 'pay' | 'newest'>('match')
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(9)

  const loadJobs = async () => {
    setLoading(true)
    try {
      const list = await getJobs({
        query,
        location: filters.location,
        hoursWindow: filters.hoursWindow,
        categoryId: filters.categoryId,
        minPay: filters.minPay,
        jobType: filters.jobType,
        urgentOnly: filters.urgentOnly,
        sortBy,
      })
      setJobs(list)
      setVisibleCount(9)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadJobs()
  }, [query, filters, sortBy])

  const resetAll = () => {
    setQuery('')
    setFilters(DEFAULT_FILTERS)
  }

  const activeCategoryName =
    filters.categoryId !== 'all'
      ? JOB_CATEGORY_PRESETS.find((c) => c.id === filters.categoryId)?.name
      : null

  const activeFilterCount =
    (filters.location.trim() ? 1 : 0) +
    (filters.hoursWindow !== 'all' ? 1 : 0) +
    (filters.categoryId !== 'all' ? 1 : 0) +
    (filters.jobType !== 'all' ? 1 : 0) +
    (filters.minPay > 0 ? 1 : 0) +
    (filters.urgentOnly ? 1 : 0)

  return (
    <div className="space-y-5">
      <SearchBar
        query={query}
        location={filters.location}
        categoryId={filters.categoryId}
        onQueryChange={setQuery}
        onLocationChange={(loc) => setFilters((f) => ({ ...f, location: loc }))}
        onCategoryChange={(cat) => setFilters((f) => ({ ...f, categoryId: cat }))}
        onSubmit={loadJobs}
        ctaLabel="Search Shifts"
      />

      {/* Controls Bar with Single Filter Drawer Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border bg-surface px-4 py-3 shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant={activeFilterCount > 0 ? 'accent' : 'outline'}
            size="sm"
            onClick={() => setFilterDrawerOpen(true)}
            className="gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <p className="text-sm font-medium text-text-muted">
            <strong className="text-text-main">{jobs.length}</strong> open shifts found
          </p>

          {filters.location.trim() && (
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, location: '' }))}
              className="inline-flex items-center gap-1 rounded-full bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy dark:bg-teal-500/15 dark:text-teal-300"
            >
              Place: {filters.location}
              <X className="h-3 w-3" />
            </button>
          )}
          {filters.hoursWindow !== 'all' && (
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, hoursWindow: 'all' }))}
              className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300"
            >
              Hours: {filters.hoursWindow}
              <X className="h-3 w-3" />
            </button>
          )}
          {activeCategoryName && (
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, categoryId: 'all' }))}
              className="inline-flex items-center gap-1 rounded-full bg-teal-500/12 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300"
            >
              {activeCategoryName}
              <X className="h-3 w-3" />
            </button>
          )}
          {filters.urgentOnly && (
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, urgentOnly: false }))}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300"
            >
              Urgent Only
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2.5">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-full sm:w-44 h-10">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="match">Best Match %</SelectItem>
              <SelectItem value="pay">Highest Pay</SelectItem>
              <SelectItem value="openings">Most Openings</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Full-Width 3-Column Job Cards Grid with Smooth Pagination */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-card border border-border bg-surface p-5"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs match these filters"
          description="Try another place name, adjust your hours filter, or reset filters."
          actionLabel="Reset All Filters"
          onAction={resetAll}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.slice(0, visibleCount).map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved={savedJobIds.includes(job.id)}
                onToggleSave={toggleSaveJob}
              />
            ))}
          </div>
          {visibleCount < jobs.length && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setVisibleCount((c) => c + 9)}
              >
                Load More Shifts ({jobs.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Slide-Over Filter Drawer with Pinned Header & Sticky Footer */}
      <Drawer open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
        <DrawerContent side="right" className="p-0 overflow-hidden flex flex-col">
          {/* Pinned Header */}
          <div className="border-b border-border bg-navy px-6 py-4 pr-14 text-white shrink-0">
            <h3 className="font-heading text-lg font-extrabold">Filter Shifts</h3>
            <p className="text-xs text-teal-200">
              Place, working hours, category, pay & urgency
            </p>
          </div>

          {/* Scrollable Filter Body */}
          <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-5">
            <FilterPanel
              filters={filters}
              onChange={(next) => setFilters(next)}
              onReset={resetAll}
            />
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center gap-3 border-t border-border bg-surface px-6 py-4 shrink-0 shadow-soft">
            <Button variant="outline" className="flex-1 gap-1.5" onClick={resetAll}>
              <RotateCcw className="h-4 w-4" />
              Reset All
            </Button>
            <Button
              variant="accent"
              className="flex-1"
              onClick={() => setFilterDrawerOpen(false)}
            >
              Show {jobs.length} Shifts
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
