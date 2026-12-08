/**
 * Lightweight fallback displayed inside layout outlets while a lazy route chunk loads.
 * Keeping Suspense inside each layout prevents full sidebar and navbar unmounts during navigation.
 */
export function PageLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center p-8">
      <div className="flex items-center gap-3 rounded-full border border-border bg-surface px-5 py-2.5 shadow-soft">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-teal-500" />
        <span className="text-xs font-semibold text-text-muted">Loading NearJob...</span>
      </div>
    </div>
  )
}
