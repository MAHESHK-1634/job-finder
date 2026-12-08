import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  className,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center',
        className
      )}
    >
      {/* Custom Storyset-style vector illustration */}
      <svg
        width="140"
        height="110"
        viewBox="0 0 140 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="mb-4"
        aria-hidden="true"
      >
        <ellipse cx="70" cy="96" rx="48" ry="8" fill="#14B8A6" fillOpacity="0.14" />
        <rect x="34" y="20" width="72" height="58" rx="14" fill="#0B1B3A" fillOpacity="0.06" stroke="#CBD5E1" strokeWidth="1.5" />
        <rect x="44" y="34" width="38" height="7" rx="3.5" fill="#14B8A6" fillOpacity="0.5" />
        <rect x="44" y="47" width="52" height="6" rx="3" fill="#CBD5E1" />
        <rect x="44" y="58" width="42" height="6" rx="3" fill="#E2E8F0" />
        <circle cx="98" cy="24" r="14" fill="#F59E0B" fillOpacity="0.2" />
        <path d="M98 18V24L102 26" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <h3 className="font-heading text-lg font-bold text-text-main">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-text-muted">{description}</p>
      {actionLabel && onAction && (
        <Button variant="accent" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
