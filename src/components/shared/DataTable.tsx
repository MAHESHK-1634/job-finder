import React, { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from './EmptyState'

export interface ColumnDef<T> {
  key: string
  header: string
  render: (row: T) => React.ReactNode
  className?: string
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchPlaceholder = 'Search records...',
  filterFn,
  pageSize = 7,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search or filter criteria.',
}: {
  data: T[]
  columns: ColumnDef<T>[]
  keyExtractor: (row: T) => string
  searchPlaceholder?: string
  filterFn?: (row: T, query: string) => boolean
  pageSize?: number
  emptyTitle?: string
  emptyDescription?: string
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    if (!query.trim() || !filterFn) return data
    return data.filter((row) => filterFn(row, query.toLowerCase()))
  }, [data, query, filterFn])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div className="space-y-4">
      {filterFn && (
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
      )}

      {slice.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={query ? 'Clear Search' : undefined}
          onAction={query ? () => setQuery('') : undefined}
        />
      ) : (
        <>
          {/* Mobile Stacked Card View (< md) */}
          <div className="space-y-3 md:hidden">
            {slice.map((row) => (
              <div
                key={keyExtractor(row)}
                className="w-full min-w-0 overflow-hidden rounded-card border border-border bg-surface p-4 shadow-soft space-y-3"
              >
                {columns.map((col, idx) => (
                  <div
                    key={col.key}
                    className={
                      idx === 0
                        ? 'min-w-0 border-b border-border pb-2.5'
                        : 'flex flex-wrap items-center justify-between gap-2 text-xs'
                    }
                  >
                    {idx > 0 && (
                      <span className="font-semibold uppercase tracking-wider text-text-muted shrink-0">
                        {col.header}
                      </span>
                    )}
                    <div className={idx === 0 ? 'min-w-0 break-words' : 'min-w-0 break-words text-right'}>
                      {col.render(row)}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="hidden md:block overflow-hidden rounded-card border border-border bg-surface shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-elevated text-xs font-semibold uppercase tracking-wider text-text-muted">
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key} className={`px-4 py-3.5 whitespace-nowrap ${col.className ?? ''}`}>
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {slice.map((row) => (
                    <tr
                      key={keyExtractor(row)}
                      className="transition-colors hover:bg-surface-elevated/60"
                    >
                      {columns.map((col) => (
                        <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className ?? ''}`}>
                          {col.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border bg-surface px-4 py-3 text-xs text-text-muted">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-2 font-semibold text-text-main">
                  Page {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
