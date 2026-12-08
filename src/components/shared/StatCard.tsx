import { useEffect, useState } from 'react'
import { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
}: {
  value: number
  suffix?: string
  prefix?: string
}) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let frame: number
    const duration = 650
    const start = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * value))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  )
}

export function StatCard({
  title,
  label,
  value,
  suffix = '',
  prefix = '',
  subtitle,
  trend,
  icon: Icon,
  tone = 'teal',
}: {
  title?: string
  label?: string
  value: number | string
  suffix?: string
  prefix?: string
  subtitle?: string
  trend?: string
  icon: LucideIcon
  tone?: 'teal' | 'navy' | 'amber' | 'success'
}) {
  const heading = title ?? label ?? ''

  const toneMap = {
    teal: {
      topBar: 'border-t-4 border-t-teal-500',
      iconBox: 'bg-teal-500 text-white shadow-soft',
      tint: 'bg-gradient-to-br from-teal-500/[0.05] to-transparent',
    },
    navy: {
      topBar: 'border-t-4 border-t-navy dark:border-t-sky-400',
      iconBox: 'bg-navy text-white shadow-soft dark:bg-sky-500',
      tint: 'bg-gradient-to-br from-navy/[0.04] to-transparent dark:from-sky-500/[0.06]',
    },
    amber: {
      topBar: 'border-t-4 border-t-amber-500',
      iconBox: 'bg-amber-500 text-navy-900 shadow-soft',
      tint: 'bg-gradient-to-br from-amber-500/[0.06] to-transparent',
    },
    success: {
      topBar: 'border-t-4 border-t-emerald-500',
      iconBox: 'bg-emerald-500 text-white shadow-soft',
      tint: 'bg-gradient-to-br from-emerald-500/[0.06] to-transparent',
    },
  }[tone]

  return (
    <Card className={cn('overflow-hidden hover:-translate-y-0.5 hover:shadow-card', toneMap.topBar, toneMap.tint)}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-text-muted">
              {heading}
            </p>
            <p className="mt-1 sm:mt-1.5 font-heading text-xl sm:text-2xl lg:text-3xl font-extrabold text-text-main">
              {typeof value === 'number' ? (
                <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
              ) : (
                `${prefix}${value}${suffix}`
              )}
            </p>
            {(subtitle || trend) && (
              <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs">
                {trend && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    {trend}
                  </span>
                )}
                {subtitle && <span className="font-medium text-text-muted truncate">{subtitle}</span>}
              </div>
            )}
          </div>
          <div
            className={cn(
              'flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl',
              toneMap.iconBox
            )}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
