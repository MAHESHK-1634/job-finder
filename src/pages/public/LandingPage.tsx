import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/controls'
import { SearchBar } from '@/components/shared/SearchBar'
import { JobCard } from '@/components/shared/JobCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { AnimatedCounter } from '@/components/shared/StatCard'
import { JOB_CATEGORY_PRESETS, PUBLIC_FAQS } from '@/lib/constants'
import { getJobs } from '@/services/jobService'
import { getAllEmployers, getAllStudents } from '@/services/adminService'
import { getReviews } from '@/services/profileService'
import { useApp } from '@/context/AppContext'
import { Employer, Job, Review, Student } from '@/types'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export function LandingPage() {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [howTab, setHowTab] = useState<'student' | 'employer'>('student')
  const { savedJobIds, toggleSaveJob, quickDemoLogin } = useApp()
  const navigate = useNavigate()
  const [activeJobs, setActiveJobs] = useState<Job[]>([])
  const [employers, setEmployers] = useState<Employer[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [reviews, setReviews] = useState<Review[]>([])

  useEffect(() => {
    getJobs({ sortBy: 'match' }).then(setActiveJobs).catch(() => setActiveJobs([]))
    getAllEmployers().then(setEmployers).catch(() => setEmployers([]))
    getAllStudents().then(setStudents).catch(() => setStudents([]))
    getReviews().then(setReviews).catch(() => setReviews([]))
  }, [])

  const featuredJobs = activeJobs.slice(0, 6)

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (location) params.set('loc', location)
    if (categoryId !== 'all') params.set('cat', categoryId)
    navigate(`/student/find-jobs?${params.toString()}`)
  }

  const handleDemoPortal = async (role: 'student' | 'employer' | 'admin') => {
    await quickDemoLogin(role)
    navigate(role === 'student' ? '/student' : role === 'employer' ? '/employer' : '/admin')
  }

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="hero-gradient relative overflow-hidden text-white">
        {/* Subtle decorative grid + glowing orbs */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.34, 0.22] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-teal-400/30 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.16, 0.26, 0.16] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
          <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy & Search */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7"
            >
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-xs font-semibold text-teal-200 backdrop-blur">
                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                <span className="truncate">Tamil Nadu’s Own Student Part-Time Job Network</span>
              </div>

              <h1 className="font-heading text-[28px] font-extrabold leading-[1.14] tracking-tight sm:text-5xl lg:text-[52px]">
                Find part-time work near you,{' '}
                <span className="bg-gradient-to-r from-teal-300 via-teal-200 to-amber-200 bg-clip-text text-transparent">
                  built for student life.
                </span>
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-lg">
                Discover verified cafes, coaching centers, bookstores, and weekend event crews
                across Chennai, Coimbatore, Madurai, Trichy, and Salem.
              </p>

              {/* Combined Search Bar */}
              <SearchBar
                query={query}
                location={location}
                categoryId={categoryId}
                onQueryChange={setQuery}
                onLocationChange={setLocation}
                onCategoryChange={setCategoryId}
                onSubmit={handleSearch}
                className="text-text-main"
              />

              {/* Trending Quick Search Chips */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-slate-300">Trending:</span>
                {[
                  { label: 'Barista · Anna Nagar', q: 'Barista', loc: 'Anna Nagar' },
                  { label: 'Python Tutor · Coimbatore', q: 'Python', loc: 'Coimbatore' },
                  { label: 'Events · T. Nagar', q: 'Event', loc: 'T. Nagar' },
                  { label: 'Front Desk · Madurai', q: 'Clinic', loc: 'Madurai' },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() =>
                      navigate(
                        `/student/find-jobs?q=${encodeURIComponent(chip.q)}&loc=${encodeURIComponent(chip.loc)}`
                      )
                    }
                    className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium text-teal-100 transition hover:bg-white/20"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Quick Demo Portal Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="font-medium text-slate-300 w-full sm:w-auto">Instant Demo:</span>
                <button
                  type="button"
                  onClick={() => handleDemoPortal('student')}
                  className="rounded-full border border-teal-400/40 bg-teal-500/20 px-3.5 py-2 sm:py-1.5 font-semibold text-white transition hover:bg-teal-500/35"
                >
                  Student Portal →
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoPortal('employer')}
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-2 sm:py-1.5 font-semibold text-white transition hover:bg-white/20"
                >
                  Employer Portal →
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoPortal('admin')}
                  className="rounded-full border border-white/25 bg-white/10 px-3.5 py-2 sm:py-1.5 font-semibold text-white transition hover:bg-white/20"
                >
                  Admin Console →
                </button>
              </div>
            </motion.div>

            {/* Right Animated Bento Collage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="relative hidden lg:col-span-5 lg:block"
            >
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="space-y-4 pt-6"
                >
                  <div className="group overflow-hidden rounded-[22px] border border-white/20 shadow-float">
                    <img
                      src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=500&q=80"
                      alt="College students collaborating on campus"
                      className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="rounded-[20px] border border-white/20 bg-white/12 p-4 backdrop-blur-md shadow-card">
                    <div className="flex items-center gap-2 text-amber-300">
                      <Zap className="h-4 w-4 fill-current" />
                      <span className="text-xs font-bold uppercase tracking-wider">Urgent Shift</span>
                    </div>
                    <p className="mt-1 font-heading text-sm font-bold text-white">
                      Evening Barista · Anna Nagar
                    </p>
                    <p className="text-xs text-teal-200">₹220/hr · 5:00 PM – 9:00 PM</p>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                  className="space-y-4"
                >
                  <div className="rounded-[20px] border border-teal-300/30 bg-white/12 p-4 backdrop-blur-md shadow-card">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-teal-200">Verified Employers</p>
                      <ShieldCheck className="h-4 w-4 text-teal-300" />
                    </div>
                    <p className="mt-1 font-heading text-2xl font-extrabold text-white">100%</p>
                    <p className="text-[11px] text-slate-200">Manual GST & Shop Act check</p>
                  </div>
                  <div className="group overflow-hidden rounded-[22px] border border-white/20 shadow-float">
                    <img
                      src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=80"
                      alt="Student working as specialty cafe barista"
                      className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Live Stats Counters */}
          <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-3 sm:gap-4 border-t border-white/15 pt-6 sm:pt-8 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-control bg-white/5 px-4 py-3 backdrop-blur-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-control bg-teal-500/25 text-teal-300">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold">
                  <AnimatedCounter value={students.length} />
                </p>
                <p className="text-xs text-slate-300">Tamil Nadu Campus Students</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-control bg-white/5 px-4 py-3 backdrop-blur-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-control bg-amber-500/25 text-amber-300">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold">
                  <AnimatedCounter value={employers.length} />
                </p>
                <p className="text-xs text-slate-300">Registered Local Employers</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-control bg-white/5 px-4 py-3 backdrop-blur-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-control bg-emerald-500/25 text-emerald-300">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-2xl font-extrabold">
                  <AnimatedCounter value={activeJobs.length} />
                </p>
                <p className="text-xs text-slate-300">Active Shifts Across TN</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REGISTERED EMPLOYERS MARQUEE */}
      {employers.length > 0 && (
        <section className="border-b border-border bg-surface py-6 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-4">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-text-muted">
              Trusted by Local Businesses Across Tamil Nadu
            </p>
          </div>
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3 px-4 sm:px-6 lg:px-8">
            {employers.map((emp) => (
              <div
                key={emp.id}
                className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface-elevated px-4 py-2 text-sm font-semibold text-text-main shadow-soft"
              >
                <img
                  src={emp.logo}
                  alt={emp.name}
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span>{emp.name}</span>
                {emp.verified && <ShieldCheck className="h-4 w-4 text-teal-500" />}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BENTO CATEGORIES GRID */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <Badge variant="teal">Browse by Category</Badge>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Gigs tailored to student life
            </h2>
          </div>
          <Link to="/student/find-jobs">
            <Button variant="outline">
              Explore All Categories <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JOB_CATEGORY_PRESETS.map((cat, idx) => {
            const catCount = activeJobs.filter(
              (j) =>
                j.categoryId === cat.id ||
                j.categoryName.toLowerCase() === cat.name.toLowerCase()
            ).length
            return (
              <motion.div
                key={cat.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={idx === 0 || idx === 3 ? 'lg:col-span-2' : ''}
              >
                <Link
                  to={`/student/find-jobs?cat=${cat.id}`}
                  className="group relative block overflow-hidden rounded-card border border-border bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading text-lg font-bold flex items-center gap-1.5">
                          {cat.name}
                          <ArrowUpRight className="h-4 w-4 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-teal-300" />
                        </h3>
                        <span className="rounded-full bg-teal-500 px-2.5 py-0.5 text-xs font-bold">
                          {catCount} {catCount === 1 ? 'shift' : 'shifts'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-200 line-clamp-1">{cat.description}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* HOW IT WORKS (3 STEPS WITH ANIMATED TAB SWITCHER) */}
      <section className="border-y border-border bg-surface py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="amber">Simple 3-Step Workflow</Badge>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              How NearJob works
            </h2>
            <div className="mt-6 inline-flex rounded-control border border-border bg-surface-elevated p-1">
              {(['student', 'employer'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHowTab(tab)}
                  className={`relative rounded-[9px] px-5 py-2 text-sm font-semibold transition-colors ${
                    howTab === tab ? 'text-white dark:text-navy-900' : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  {howTab === tab && (
                    <motion.span
                      layoutId="howItWorksTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[9px] bg-navy dark:bg-teal-500 shadow-soft"
                    />
                  )}
                  <span className="relative z-10">
                    {tab === 'student' ? 'For Students' : 'For Employers'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <motion.div
            key={howTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-10 grid gap-6 md:grid-cols-3"
          >
            {(howTab === 'student'
              ? [
                  {
                    step: '01',
                    icon: Award,
                    title: 'Build Your Student Profile',
                    desc: 'Add your college, skills, and Tamil Nadu neighborhood in under 60 seconds.',
                  },
                  {
                    step: '02',
                    icon: MapPin,
                    title: 'Search Shifts by Place & Hours',
                    desc: 'Filter openings by place name, morning/evening hours, and hourly pay.',
                  },
                  {
                    step: '03',
                    icon: CheckCircle2,
                    title: 'Apply in 3 Taps & Chat',
                    desc: 'Send a quick note to verified local owners and coordinate your first shift in chat.',
                  },
                ]
              : [
                  {
                    step: '01',
                    icon: ShieldCheck,
                    title: 'Verify Your Business',
                    desc: 'Register your shop, cafe, clinic, or tuition center and get a trusted Verified Badge.',
                  },
                  {
                    step: '02',
                    icon: Zap,
                    title: 'Post Shift & Place Details',
                    desc: 'Set hourly/shift pay, exact work hours, and neighborhood in under 3 minutes.',
                  },
                  {
                    step: '03',
                    icon: Users,
                    title: 'Hire Local Students Fast',
                    desc: 'Review student skills, college details, and accept hires in one click.',
                  },
                ]
            ).map((item) => {
              const Icon = item.icon
              return (
                <Card
                  key={item.step}
                  className="group relative overflow-hidden border-t-4 border-t-teal-500 p-6 hover:-translate-y-1 hover:shadow-card"
                >
                  <span className="font-heading text-4xl font-extrabold text-teal-500/15 absolute right-5 top-4 transition-transform group-hover:scale-110">
                    {item.step}
                  </span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-control bg-teal-500/12 text-teal-600 dark:text-teal-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-bold text-text-main">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">{item.desc}</p>
                </Card>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* FEATURED & URGENT JOBS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="amber">Hiring This Week</Badge>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Featured & urgent shifts nearby
            </h2>
          </div>
          <Link to="/student/find-jobs" className="w-full sm:w-auto">
            <Button variant="accent" className="w-full sm:w-auto">
              View All {activeJobs.length} Jobs <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {featuredJobs.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No active jobs published in Firebase yet"
              description="Employer-posted shifts across Tamil Nadu will appear here live once published."
              actionLabel="Post First Shift"
              onAction={() => navigate('/employer/post-job')}
            />
          </div>
        ) : (
          <div className="mt-6 sm:mt-8 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job, idx) => (
              <motion.div
                key={job.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <JobCard
                  job={job}
                  isSaved={savedJobIds.includes(job.id)}
                  onToggleSave={toggleSaveJob}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* PLACE-BASED NEIGHBORHOOD SEARCH SECTION */}
      <section className="border-y border-border bg-surface py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <Badge variant="teal">Tamil Nadu Hub Search</Badge>
              <h2 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
                Search shifts across Tamil Nadu
              </h2>
              <p className="text-sm leading-relaxed text-text-muted sm:text-base">
                Simply type your city or neighborhood—like Anna Nagar, T. Nagar, Adyar, Coimbatore,
                Madurai, or Trichy—to discover verified part-time roles nearby.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
                <Link to="/student/find-jobs" className="w-full sm:w-auto">
                  <Button variant="default" size="lg" className="w-full sm:w-auto">
                    <MapPin className="h-4 w-4 text-teal-400" />
                    Search by Place
                  </Button>
                </Link>
                <Link to="/register" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            </div>

            <div className="min-w-0 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 lg:col-span-7">
              {['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Vellore'].map(
                (city, idx) => {
                  const hubCount = activeJobs.filter(
                    (j) =>
                      j.area.toLowerCase().includes(city.toLowerCase()) ||
                      (j.district ?? '').toLowerCase().includes(city.toLowerCase()) ||
                      (city === 'Tiruchirappalli' && j.area.toLowerCase().includes('trichy'))
                  ).length
                  return (
                    <motion.div
                      key={city}
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                    >
                      <Link
                        to={`/student/find-jobs?loc=${encodeURIComponent(city)}`}
                        className="group block rounded-card border border-border bg-surface-elevated p-4 shadow-soft transition-all hover:-translate-y-1 hover:border-teal-500/50 hover:shadow-card"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-300">
                            <MapPin className="h-4 w-4" />
                          </span>
                          <span className="rounded-full bg-teal-500/12 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                            {hubCount} {hubCount === 1 ? 'shift' : 'shifts'}
                          </span>
                        </div>
                        <p className="mt-3 font-heading text-base font-bold text-text-main group-hover:text-teal-600 dark:group-hover:text-teal-300">
                          {city === 'Tiruchirappalli' ? 'Trichy' : city}
                        </p>
                        <p className="mt-0.5 text-xs text-text-muted inline-flex items-center gap-1">
                          View local openings
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                        </p>
                      </Link>
                    </motion.div>
                  )
                }
              )}
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY REVIEWS */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="teal">Community Stories</Badge>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Recent reviews from Tamil Nadu members
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((rev, idx) => (
              <motion.div
                key={rev.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
              >
                <Card className="flex h-full flex-col justify-between border-t-4 border-t-teal-500 p-6 hover:-translate-y-1 hover:shadow-card">
                  <div>
                    <Badge variant="amber">{rev.rating.toFixed(1)} ★ Review</Badge>
                    <p className="mt-4 text-sm leading-relaxed text-text-main">“{rev.comment}”</p>
                  </div>
                  <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                    <img
                      src={rev.authorAvatar}
                      alt={rev.authorName}
                      loading="lazy"
                      className="h-11 w-11 rounded-full object-cover ring-2 ring-teal-500/30"
                    />
                    <div>
                      <p className="font-heading text-sm font-bold text-text-main">{rev.authorName}</p>
                      <p className="text-xs text-text-muted">{rev.jobTitle}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ ACCORDION */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <Badge variant="outline">Got Questions?</Badge>
          <h2 className="mt-2 font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
            Frequently asked questions
          </h2>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {PUBLIC_FAQS.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="hero-gradient relative overflow-hidden rounded-[22px] sm:rounded-[24px] px-5 py-10 text-center text-white shadow-float sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full bg-teal-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -right-12 -bottom-12 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative z-10">
            <h2 className="font-heading text-2xl font-extrabold sm:text-4xl">
              Ready to earn in your neighborhood?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-200 sm:text-base">
              Join thousands of Tamil Nadu students finding safe, verified part-time roles nearby.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3 sm:gap-4">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="highlight" size="lg" className="w-full sm:w-auto">
                  Create Student Account
                </Button>
              </Link>
              <Link to="/register" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Hire Local Students
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
