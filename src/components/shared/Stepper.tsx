import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Stepper({
  steps,
  currentStep,
}: {
  steps: string[]
  currentStep: number
}) {
  return (
    <nav aria-label="Progress" className="w-full space-y-2">
      <ol className="flex items-center justify-between gap-2">
        {steps.map((label, index) => {
          const isCompleted = index < currentStep
          const isActive = index === currentStep
          return (
            <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                    isCompleted
                      ? 'bg-teal-500 text-white'
                      : isActive
                        ? 'bg-navy text-white ring-4 ring-teal-500/20 dark:bg-teal-500 dark:text-navy-900'
                        : 'border border-border bg-surface text-text-muted'
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
                </span>
                <span
                  className={cn(
                    'hidden text-xs font-semibold sm:inline whitespace-nowrap',
                    isActive ? 'text-text-main' : 'text-text-muted'
                  )}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'h-0.5 flex-1 rounded-full transition-colors',
                    isCompleted ? 'bg-teal-500' : 'bg-border'
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
      <p className="text-xs font-semibold text-teal-600 dark:text-teal-300 sm:hidden">
        Step {currentStep + 1} of {steps.length}: {steps[currentStep]}
      </p>
    </nav>
  )
}
