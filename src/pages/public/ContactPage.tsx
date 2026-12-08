import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { Mail, MapPin, Phone, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  topic: z.string().min(3, 'Please provide a short subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactForm = z.infer<typeof contactSchema>

const QUICK_TOPICS = [
  'Employer Verification',
  'Student Shift Support',
  'Campus Partnership',
  'Report Safety Issue',
]

export function ContactPage() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: '' },
  })

  const activeTopic = watch('topic')

  const onSubmit = async (data: ContactForm) => {
    await new Promise((r) => setTimeout(r, 350))
    toast.success(`Thanks ${data.name}! Our Tamil Nadu support team will reply within 24 hours.`)
    reset()
  }

  return (
    <div className="space-y-10 sm:space-y-12 pb-12 sm:pb-16 overflow-x-hidden">
      {/* Branded Header */}
      <section className="hero-gradient py-10 sm:py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Badge variant="amber" className="bg-amber-400/20 text-amber-200 border border-amber-300/30">
            Contact Support · Tamil Nadu
          </Badge>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            We’re here to help students & local businesses
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
            Questions about employer verification, college partnerships across Tamil Nadu, or safety reports? Drop us a note.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0 space-y-4 lg:col-span-5"
          >
            {[
              { icon: Mail, title: 'Email Support', value: 'support@nearjob.in', border: 'border-t-teal-500' },
              { icon: Phone, title: 'Tamil Nadu Helpline', value: '+91 44 4123 9800 (9 AM – 7 PM)', border: 'border-t-navy dark:border-t-sky-400' },
              {
                icon: MapPin,
                title: 'Chennai Hub (Tamil Nadu)',
                value: '2nd Avenue, Anna Nagar, Chennai, Tamil Nadu 600040',
                border: 'border-t-amber-500',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} className={`flex items-start gap-4 border-t-4 ${item.border} p-5`}>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-teal-500/12 text-teal-600 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-text-main">{item.title}</h3>
                    <p className="mt-1 text-sm text-text-muted">{item.value}</p>
                  </div>
                </Card>
              )
            })}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="min-w-0 lg:col-span-7"
          >
            <Card className="border-t-4 border-t-teal-500 p-6 sm:p-8">
              <div className="mb-5 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
                  Select a quick topic
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setValue('topic', topic, { shouldValidate: true })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        activeTopic === topic
                          ? 'border-teal-500 bg-teal-500 text-white'
                          : 'border-border bg-surface-elevated text-text-muted hover:text-text-main'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Your Name</label>
                    <Input placeholder="Aarav Sharma" {...register('name')} />
                    {errors.name && <p className="text-xs text-danger">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Email Address</label>
                    <Input placeholder="you@campus.edu" {...register('email')} />
                    {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Subject</label>
                  <Input placeholder="Employer verification or campus inquiry" {...register('topic')} />
                  {errors.topic && <p className="text-xs text-danger">{errors.topic.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Message</label>
                  <Textarea rows={4} placeholder="Tell us how we can assist..." {...register('message')} />
                  {errors.message && <p className="text-xs text-danger">{errors.message.message}</p>}
                </div>

                <Button type="submit" variant="accent" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
