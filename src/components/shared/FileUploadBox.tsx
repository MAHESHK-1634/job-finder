import { FileText, Trash2, UploadCloud } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function FileUploadBox({
  label,
  hint = 'PDF, PNG or JPG up to 5MB',
  fileName,
  accept = '.pdf,.png,.jpg,.jpeg',
  onFileSelect,
  onClear,
}: {
  label: string
  hint?: string
  fileName?: string
  accept?: string
  onFileSelect: (name: string) => void
  onClear?: () => void
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-text-main">{label}</p>
      {fileName ? (
        <div className="flex items-center justify-between gap-3 rounded-control border border-teal-500/40 bg-teal-500/10 p-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-300" />
            <span className="truncate text-sm font-medium text-text-main">{fileName}</span>
          </div>
          {onClear && (
            <Button type="button" variant="ghost" size="sm" onClick={onClear} aria-label="Remove file">
              <Trash2 className="h-4 w-4 text-danger" />
            </Button>
          )}
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-border bg-surface-elevated/60 px-4 py-7 text-center transition-colors hover:border-teal-500">
          <UploadCloud className="mb-2 h-8 w-8 text-teal-500" />
          <span className="text-sm font-semibold text-text-main">
            Click to upload or drag & drop
          </span>
          <span className="mt-1 text-xs text-text-muted">{hint}</span>
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onFileSelect(file.name)
            }}
          />
        </label>
      )}
    </div>
  )
}
