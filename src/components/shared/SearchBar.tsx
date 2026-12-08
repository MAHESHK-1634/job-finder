import { FormEvent } from 'react'
import { MapPin, Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { JOB_CATEGORY_PRESETS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function SearchBar({
  query,
  location,
  categoryId,
  onQueryChange,
  onLocationChange,
  onCategoryChange,
  onSubmit,
  ctaLabel = 'Find Jobs',
  className,
}: {
  query: string
  location: string
  categoryId: string
  onQueryChange: (val: string) => void
  onLocationChange: (val: string) => void
  onCategoryChange: (val: string) => void
  onSubmit: () => void
  ctaLabel?: string
  className?: string
}) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex flex-col gap-2.5 rounded-[20px] border border-border bg-surface p-2.5 shadow-float md:flex-row md:items-center',
        className
      )}
    >
      <div className="flex flex-[1.2] items-center gap-2.5 px-3 py-1.5 min-w-0">
        <Search className="h-5 w-5 shrink-0 text-teal-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Job, skill, or cafe..."
          aria-label="Job title or skill"
          className="w-full min-w-0 bg-transparent text-sm text-text-main placeholder:text-text-muted focus:outline-none min-h-[38px]"
        />
      </div>

      <div className="hidden h-7 w-px bg-border md:block" />

      <div className="flex flex-1 items-center gap-2.5 px-3 py-1.5 border-t border-border md:border-t-0 min-w-0">
        <MapPin className="h-5 w-5 shrink-0 text-amber-500" />
        <input
          type="text"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="Chennai, Madurai..."
          aria-label="Location or place"
          className="w-full min-w-0 bg-transparent text-sm text-text-main placeholder:text-text-muted focus:outline-none min-h-[38px]"
        />
      </div>

      <div className="hidden h-7 w-px bg-border md:block" />

      <div className="w-full md:w-44 border-t border-border pt-2 md:border-t-0 md:pt-0">
        <Select value={categoryId} onValueChange={onCategoryChange}>
          <SelectTrigger className="border-0 bg-transparent shadow-none focus:ring-0">
            <div className="flex items-center gap-2 truncate">
              <SlidersHorizontal className="h-4 w-4 text-text-muted shrink-0" />
              <SelectValue placeholder="All Categories" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {JOB_CATEGORY_PRESETS.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" variant="shimmer" size="lg" className="w-full md:w-auto px-7">
        {ctaLabel}
      </Button>
    </form>
  )
}
