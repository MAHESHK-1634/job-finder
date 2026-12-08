import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Award, CheckCircle2, Compass, MapPin, ShieldCheck, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AnimatedCounter } from '@/components/shared/StatCard'

export function AboutPage() {
  return (
    <div className="space-y-10 sm:space-y-16 pb-12 sm:pb-16 overflow-x-hidden">
      {/* Branded Navy-Teal Header */}
      <section className="hero-gradient relative overflow-hidden py-10 sm:py-16 text-white">
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="min-w-0 space-y-4"
            >
              <Badge variant="amber" className="bg-amber-400/20 text-amber-200 border border-amber-300/30">
                About NearJob · Tamil Nadu
              </Badge>
              <h1 className="font-heading text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Built so college students earn safely right in their city.
              </h1>
              <p className="text-base leading-relaxed text-slate-200">
                Traditional job boards are built for full-time corporate resumes. NearJob connects
                students across Chennai, Coimbatore, Madurai, Trichy, Salem, and Vellore with
                verified cafes, tuition centers, bookstores, clinics, and event crews.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
                <Link to="/student/find-jobs" className="w-full sm:w-auto">
                  <Button variant="highlight" size="lg" className="w-full sm:w-auto">
                    Explore Open Shifts
                  </Button>
                </Link>
                <Link to="/contact" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto border-white/25 bg-white/10 text-white hover:bg-white/20"
                  >
                    Contact Campus Team
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="min-w-0 overflow-hidden rounded-[22px] sm:rounded-[24px] border border-white/20 shadow-float"
            >
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80"
                alt="Students studying and working together"
                className="h-56 sm:h-72 lg:h-80 w-full object-cover"
              />
            </motion.div>
          </div>

          {/* Animated Metrics Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-white/15 pt-8 sm:grid-cols-4">
            {[
              { label: 'TN Students', value: 2240, suffix: '+' },
              { label: 'Verified Employers', value: 185, suffix: '+' },
              { label: 'Active Shifts', value: 392, suffix: '+' },
              { label: 'Cities & Districts', value: 12, suffix: '+' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-control bg-white/10 p-4 backdrop-blur-sm">
                <p className="font-heading text-2xl font-extrabold text-teal-300">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="teal">Why NearJob</Badge>
          <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Designed around safety, proximity & fair pay
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Compass,
              title: 'Place-First Discovery',
              desc: 'Search directly by your neighborhood or district so commutes never eat into study hours.',
              accent: 'border-t-teal-500',
            },
            {
              icon: ShieldCheck,
              title: 'Screened Employers',
              desc: 'Registration checks and moderation review before shifts go live across Tamil Nadu.',
              accent: 'border-t-navy dark:border-t-sky-400',
            },
            {
              icon: Users,
              title: 'Student-Friendly Shifts',
              desc: 'Part-time morning, afternoon, evening, and weekend gigs built around college life.',
              accent: 'border-t-amber-500',
            },
            {
              icon: Award,
              title: 'Fair & Transparent',
              desc: 'Upfront hourly, shift, or daily pay shown clearly on every job card.',
              accent: 'border-t-emerald-500',
            },
          ].map((v, idx) => {
            const Icon = v.icon
            return (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Card className={`h-full border-t-4 ${v.accent} p-6 hover:-translate-y-1 hover:shadow-card`}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-control bg-teal-500/12 text-teal-600 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-text-main">{v.title}</h3>
                  <p className="mt-1.5 text-sm text-text-muted">{v.desc}</p>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Tamil Nadu Coverage Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Card className="border-t-4 border-t-teal-500 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-heading text-xl font-bold text-text-main sm:text-2xl">
                Active Tamil Nadu Campus Hubs
              </h2>
              <p className="text-sm text-text-muted">
                Serving students across major university towns with verified hyperlocal businesses.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'Chennai (Anna Nagar · T. Nagar · Adyar)',
                'Coimbatore (RS Puram · Peelamedu)',
                'Madurai (KK Nagar)',
                'Trichy (Thillai Nagar)',
                'Salem (Fairlands)',
                'Vellore (Katpadi)',
              ].map((hub) => (
                <span
                  key={hub}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-text-main"
                >
                  <MapPin className="h-3.5 w-3.5 text-teal-500" />
                  {hub}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-5 text-xs text-text-muted">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              100% Free for Students
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-600 dark:text-teal-300">
              <CheckCircle2 className="h-4 w-4" />
              Admin-Moderated Listings
            </span>
          </div>
        </Card>
      </section>
    </div>
  )
}
