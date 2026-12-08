import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/controls'
import { EmptyState } from '@/components/shared/EmptyState'
import { cn } from '@/lib/utils'

type FaqTopic = 'all' | 'students' | 'employers' | 'safety' | 'tamilnadu'

interface FaqItem {
  id: string
  topic: Exclude<FaqTopic, 'all'>
  topicLabel: string
  q: string
  a: string
}

const FAQ_TOPICS: { key: FaqTopic; label: string }[] = [
  { key: 'all', label: 'All Topics' },
  { key: 'students', label: 'For Students' },
  { key: 'employers', label: 'For Employers' },
  { key: 'safety', label: 'Pay & Safety' },
  { key: 'tamilnadu', label: 'Tamil Nadu Hubs' },
]

const EXTENDED_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    topic: 'students',
    topicLabel: 'Students',
    q: 'How does NearJob match me with part-time shifts in Tamil Nadu?',
    a: 'NearJob compares the place name you type (e.g., Anna Nagar, RS Puram, KK Nagar), your skills, and preferred working hours (Morning, Afternoon, Evening, or Full Day) to rank shifts by Match %.',
  },
  {
    id: 'faq-2',
    topic: 'students',
    topicLabel: 'Students',
    q: 'Is there any fee or commission deducted from student payouts?',
    a: 'Zero fees ever. NearJob is 100% free for college students across Tamil Nadu — employers pay your full agreed hourly, shift, or daily rate directly.',
  },
  {
    id: 'faq-3',
    topic: 'students',
    topicLabel: 'Students',
    q: 'Can I work strictly in evening hours or only on weekends?',
    a: 'Yes! Open Find Jobs, tap Filters, and select your preferred Working Hours (Morning 6 AM – 12 PM, Afternoon 12 PM – 5 PM, or Evening 5 PM – 10 PM) or choose Weekend Only / One-Day Event schedules.',
  },
  {
    id: 'faq-4',
    topic: 'students',
    topicLabel: 'Students',
    q: 'Do I need a PDF resume to apply for part-time jobs?',
    a: 'Uploading a resume is optional but recommended. Your NearJob profile (college, degree, skills, phone, email, and short cover note) is sent with every application, and employers can view or download your uploaded PDF resume right from the applicant details drawer.',
  },
  {
    id: 'faq-5',
    topic: 'employers',
    topicLabel: 'Employers',
    q: 'How do local Tamil Nadu businesses post a part-time shift?',
    a: 'Switch to or sign in as an Employer and open Post a Job. Enter the job title, type any job category freely, set pay and working days, choose the Tamil Nadu District (from all 38 districts) and locality, preview your student card live, and publish in under 2 minutes.',
  },
  {
    id: 'faq-6',
    topic: 'employers',
    topicLabel: 'Employers',
    q: 'What applicant information do employers see after a student applies?',
    a: 'Inside the Applicants page, clicking Full Details opens the candidate drawer with their mobile number (click-to-call & copy), email address, Tamil Nadu locality, college & year, all verified skills, cover note, and uploaded resume preview/download.',
  },
  {
    id: 'faq-7',
    topic: 'employers',
    topicLabel: 'Employers',
    q: 'Can employers enter custom job categories beyond cafes or tutoring?',
    a: 'Yes! In Post a Job, the Category field is a free-text input so bookstores, coaching centers, robotics labs, clinics, bakeries, or campus event teams can label their shift accurately.',
  },
  {
    id: 'faq-8',
    topic: 'safety',
    topicLabel: 'Pay & Safety',
    q: 'How do payments work — hourly, per shift, or weekly UPI?',
    a: 'Employers list transparent pay on every card (e.g., ₹220/hr, ₹350/hr, or ₹1,250/day). Payouts are settled directly between you and the business via UPI or bank transfer weekly or immediately after one-day shifts.',
  },
  {
    id: 'faq-9',
    topic: 'safety',
    topicLabel: 'Pay & Safety',
    q: 'How does NearJob keep job listings authentic and student-safe?',
    a: 'Every job listing goes through automated policy checks and admin moderation queues for fair minimum pay, accurate timings, and legitimate business contact details. Any unpaid trial or suspicious post can be reported in one click.',
  },
  {
    id: 'faq-10',
    topic: 'safety',
    topicLabel: 'Pay & Safety',
    q: 'How quickly do employers reply after I apply?',
    a: 'Most Tamil Nadu employers reply within 4–24 hours inside NearJob Messages. Jobs marked Urgent typically confirm interviews the same day.',
  },
  {
    id: 'faq-11',
    topic: 'tamilnadu',
    topicLabel: 'Tamil Nadu',
    q: 'Which cities and districts in Tamil Nadu are supported?',
    a: 'NearJob supports all 38 districts of Tamil Nadu when posting jobs, with active student & business hubs across Chennai (Anna Nagar, T. Nagar, Adyar, Velachery), Coimbatore (RS Puram), Madurai (KK Nagar), Tiruchirappalli (Thillai Nagar), Salem (Fairlands), and Vellore (Katpadi).',
  },
  {
    id: 'faq-12',
    topic: 'tamilnadu',
    topicLabel: 'Tamil Nadu',
    q: 'Can Samacheer & State Board tuition centers hire college mentors?',
    a: 'Yes! Tutoring & coaching academies across Chennai, Madurai, Coimbatore, and Trichy frequently hire college students to mentor Class 6–12 Samacheer, State Board, and STEM batches after lecture hours.',
  },
]

export function FaqPage() {
  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState<FaqTopic>('all')

  const filteredFaqs = EXTENDED_FAQS.filter((item) => {
    const matchesTopic = topic === 'all' || item.topic === topic
    const query = search.trim().toLowerCase()
    const matchesQuery =
      !query ||
      item.q.toLowerCase().includes(query) ||
      item.a.toLowerCase().includes(query) ||
      item.topicLabel.toLowerCase().includes(query)
    return matchesTopic && matchesQuery
  })

  return (
    <div className="space-y-10 sm:space-y-12 pb-12 sm:pb-16 overflow-x-hidden">
      {/* Navy-Teal Hero Header */}
      <section className="hero-gradient relative overflow-hidden py-14 text-white">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-8 h-48 w-48 rounded-full bg-amber-400/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8 space-y-5">
          <Badge variant="amber" className="bg-amber-400/20 text-amber-200 border border-amber-300/30">
            Tamil Nadu Help Center
          </Badge>
          <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-slate-200 sm:text-base">
            Everything students and Tamil Nadu employers need to know about place-based search,
            working hours, fair payouts, and safe local hiring.
          </p>

          <div className="mx-auto flex max-w-lg items-center gap-2.5 rounded-control bg-surface px-4 py-1.5 text-text-main shadow-float">
            <Search className="h-4 w-4 text-teal-500 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g., Coimbatore, resume, payout, district)..."
              className="w-full bg-transparent py-2 text-sm text-text-main placeholder:text-text-muted focus:outline-none"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 3 Key Highlights */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: IndianRupee,
              title: 'Zero Fee for Students',
              desc: '100% free browsing, resume uploads, and direct employer chat with zero salary cuts.',
              tone: 'bg-teal-500/10 text-teal-600 dark:text-teal-300',
            },
            {
              icon: MapPin,
              title: 'All 38 TN Districts',
              desc: 'Search by locality across Chennai, Coimbatore, Madurai, Trichy, Salem, Vellore & more.',
              tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
            },
            {
              icon: ShieldCheck,
              title: 'Moderated Local Shifts',
              desc: 'Transparent pay rates, safety reporting, and verified contact info for every listing.',
              tone: 'bg-navy/10 text-navy dark:bg-sky-500/15 dark:text-sky-300',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.06 }}
            >
              <Card className="h-full p-5 space-y-2.5 hover:shadow-card transition-shadow">
                <div className={cn('inline-flex h-10 w-10 items-center justify-center rounded-xl', item.tone)}>
                  <item.icon className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-base font-bold text-text-main">{item.title}</h2>
                <p className="text-xs leading-relaxed text-text-muted">{item.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Topic Tabs + Accordion */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {FAQ_TOPICS.map((t) => {
                const active = topic === t.key
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTopic(t.key)}
                    className={cn(
                      'rounded-full border px-4 py-1.5 text-xs font-bold transition',
                      active
                        ? 'border-teal-500 bg-teal-500 text-white shadow-soft'
                        : 'border-border bg-surface text-text-muted hover:border-teal-500/40 hover:text-text-main'
                    )}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted">
              <HelpCircle className="h-3.5 w-3.5 text-teal-500" />
              Showing {filteredFaqs.length} questions
            </span>
          </div>

          {filteredFaqs.length === 0 ? (
            <EmptyState
              title="No matching questions found"
              description="Try clearing your search term or switching topic filters."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('')
                setTopic('all')
              }}
            />
          ) : (
            (() => {
              const midpoint = Math.ceil(filteredFaqs.length / 2)
              const leftFaqs = filteredFaqs.slice(0, midpoint)
              const rightFaqs = filteredFaqs.slice(midpoint)
              const renderFaqList = (items: FaqItem[]) => (
                <Accordion type="single" collapsible className="w-full space-y-3">
                  {items.map((item) => (
                    <AccordionItem key={item.id} value={item.id}>
                      <AccordionTrigger className="items-start text-left">
                        <span className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 text-left">
                          <Badge
                            variant="outline"
                            className="w-fit shrink-0 text-[10px] font-bold uppercase tracking-wide"
                          >
                            {item.topicLabel}
                          </Badge>
                          <span>{item.q}</span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>{item.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )

              return (
                <div className="grid gap-4 lg:grid-cols-2 items-start">
                  <div className={cn('min-w-0', rightFaqs.length === 0 && 'lg:col-span-2')}>
                    {renderFaqList(leftFaqs)}
                  </div>
                  {rightFaqs.length > 0 && (
                    <div className="min-w-0">{renderFaqList(rightFaqs)}</div>
                  )}
                </div>
              )
            })()
          )}
        </div>

        {/* Quick-Start Checklists for Students & Employers */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-t-4 border-t-teal-500 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/12 text-teal-600 dark:text-teal-300">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-text-main">
                  Student Quick-Start Guide
                </h3>
                <p className="text-xs text-text-muted">Get hired faster around your Tamil Nadu campus</p>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-text-muted">
              {[
                'Add your Tamil Nadu place/college, skills, phone, and email in Profile & Settings.',
                'Attach a clean PDF resume so verified employers can inspect your full details in one click.',
                'Use Place Search & Working Hours filter on Find Jobs to apply only to fitting shifts.',
                'Track status updates live and reply quickly in NearJob Messages.',
              ].map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <Link to="/student/find-jobs" className="inline-block pt-1">
              <Button variant="accent" size="sm">
                <Sparkles className="h-4 w-4" />
                Browse Tamil Nadu Shifts
              </Button>
            </Link>
          </Card>

          <Card className="border-t-4 border-t-navy dark:border-t-sky-400 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/10 text-navy dark:bg-sky-500/15 dark:text-sky-300">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-text-main">
                  Employer Hiring Guide
                </h3>
                <p className="text-xs text-text-muted">Fill part-time shifts across all 38 districts</p>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm text-text-muted">
              {[
                'Describe the shift clearly and type any custom category in Post a Job.',
                'Select your exact Tamil Nadu district, neighborhood/place, and shift timings.',
                'Review full applicant details (mobile number, email, skills & resume) in Applicants.',
                'Confirm hires fast with one-click Accept Hire and chat coordination.',
              ].map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-navy dark:text-sky-400" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <Link to="/register" className="inline-block pt-1">
              <Button variant="outline" size="sm">
                <Clock className="h-4 w-4 text-teal-500" />
                Post Your First Shift
              </Button>
            </Link>
          </Card>
        </div>

        {/* Support Footer Card */}
        <Card className="border-t-4 border-t-teal-500 p-6 sm:p-8 shadow-soft">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <h3 className="font-heading text-xl font-bold text-text-main">
                Still have a question for our Chennai desk?
              </h3>
              <p className="text-sm text-text-muted">
                Our Tamil Nadu student & employer support team responds daily from 9 AM to 7 PM IST.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-text-main">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-teal-500" />
                  support@nearjob.in
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-teal-500" />
                  +91 44 4123 9800
                </span>
              </div>
            </div>
            <Link to="/contact" className="shrink-0">
              <Button variant="accent" size="lg">
                Contact Support
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
