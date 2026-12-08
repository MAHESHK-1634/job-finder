import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-navy-50 text-navy dark:bg-navy-700 dark:text-slate-100',
        teal: 'bg-teal-500/12 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
        amber: 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
        success: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        danger: 'bg-red-500/15 text-red-700 dark:text-red-300',
        outline: 'border border-border text-text-muted bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
