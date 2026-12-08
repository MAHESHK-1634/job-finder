import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-navy text-white hover:bg-navy-700 shadow-soft dark:bg-teal-500 dark:text-navy-900 dark:hover:bg-teal-400',
        accent: 'bg-teal-500 text-white hover:bg-teal-600 shadow-soft',
        shimmer:
          'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-card hover:from-teal-600 hover:to-teal-700 hover:shadow-float hover:-translate-y-0.5',
        highlight: 'bg-amber-500 text-navy-900 hover:bg-amber-400 shadow-soft',
        outline:
          'border border-border bg-surface text-text-main hover:bg-surface-elevated hover:border-teal-500/50',
        ghost: 'text-text-main hover:bg-surface-elevated',
        danger: 'bg-danger text-white hover:bg-red-600 shadow-soft',
      },
      size: {
        default: 'h-11 px-5 py-2.5',
        sm: 'h-9 px-3.5 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
)
Button.displayName = 'Button'
