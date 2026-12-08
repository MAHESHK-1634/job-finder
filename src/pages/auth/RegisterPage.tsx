import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
} from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Stepper } from '@/components/shared/Stepper'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ALL_SKILLS, DEFAULT_CENTER } from '@/lib/constants'
import { cn, getPasswordStrength } from '@/lib/utils'
import { registerEmployer, registerStudent } from '@/services/authService'
import { useApp } from '@/context/AppContext'

export function RegisterPage() {
  const [role, setRole] = useState<'student' | 'employer'>('student')
  const [step, setStep] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { setAuthUser } = useApp()
  const navigate = useNavigate()

  // Shared Account Fields
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Student Fields
  const [stuName, setStuName] = useState('')
  const [stuPhone, setStuPhone] = useState('')
  const [college, setCollege] = useState('')
  const [degree, setDegree] = useState('')
  const [year, setYear] = useState('2nd Year')
  const [stuArea, setStuArea] = useState('Anna Nagar, Chennai')
  const [skills, setSkills] = useState<string[]>(['Customer Service', 'English Communication'])
  const [prefSlots, setPrefSlots] = useState<string[]>(['Evening Shifts', 'Weekends'])

  // Employer Fields
  const [bizName, setBizName] = useState('')
  const [bizType, setBizType] = useState('Specialty Cafe')
  const [bizPhone, setBizPhone] = useState('')
  const [bizDescription, setBizDescription] = useState('')
  const [bizAddress, setBizAddress] = useState('')
  const [bizArea, setBizArea] = useState('T. Nagar, Chennai')
  const [coords, setCoords] = useState({ lat: DEFAULT_CENTER.lat, lng: DEFAULT_CENTER.lng })

  const [errorMsg, setErrorMsg] = useState('')
  const strength = getPasswordStrength(password)

  const steps =
    role === 'student'
      ? ['Account', 'Basic Profile', 'Skills & Interests']
      : ['Account', 'Business Details', 'Location']

  const validateStep = (): boolean => {
    setErrorMsg('')
    if (step === 0) {
      if (!email.includes('@')) {
        setErrorMsg('Please enter a valid email address.')
        return false
      }
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters long.')
        return false
      }
    }
    if (step === 1 && role === 'student') {
      if (!stuName.trim() || !college.trim() || !degree.trim()) {
        setErrorMsg('Please fill in your full name, college, and degree.')
        return false
      }
    }
    if (step === 1 && role === 'employer') {
      if (!bizName.trim() || !bizPhone.trim() || !bizDescription.trim()) {
        setErrorMsg('Please complete your business name, phone, and short description.')
        return false
      }
    }
    if (step === 2 && role === 'employer' && !bizAddress.trim()) {
      setErrorMsg('Please enter your business street address.')
      return false
    }
    return true
  }

  const handleNext = () => {
    if (!validateStep()) return
    setStep((s) => Math.min(2, s + 1))
  }

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  const togglePrefSlot = (slot: string) => {
    setPrefSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    )
  }

  const handleComplete = async () => {
    if (!validateStep()) return
    setSubmitting(true)
    try {
      if (role === 'student') {
        const user = await registerStudent({
          name: stuName,
          email,
          password,
          phone: stuPhone || '+91 98000 00000',
          college,
          degree,
          year,
          area: stuArea,
          skills,
        })
        setAuthUser(user)
        toast.success('Student account created! Welcome to NearJob.')
        navigate('/student')
      } else {
        const user = await registerEmployer({
          name: bizName,
          email,
          password,
          phone: bizPhone,
          businessType: bizType,
          address: bizAddress,
          area: bizArea,
          description: bizDescription,
        })
        setAuthUser(user)
        toast.success('Employer account created! Welcome to NearJob.')
        navigate('/employer')
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code
      const msg =
        code === 'auth/email-already-in-use'
          ? 'An account with this email already exists. Try signing in instead.'
          : err instanceof Error
            ? err.message
            : 'Unable to create account right now.'
      setErrorMsg(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-12 bg-background">
      {/* Left Gradient Sidebar */}
      <div className="hero-gradient relative hidden flex-col justify-between p-10 text-white lg:col-span-5 lg:flex">
        <BrandLogo light />
        <div className="space-y-5">
          <h1 className="font-heading text-3xl font-extrabold leading-tight">
            Join Tamil Nadu’s trusted campus work network.
          </h1>
          <p className="text-sm text-slate-200">
            Email & password registration takes less than 2 minutes. Choose your role to get a
            tailored onboarding experience.
          </p>
          <div className="overflow-hidden rounded-[22px] border border-white/20">
            <img
              src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=700&q=80"
              alt="Students and mentors collaborating"
              className="h-52 w-full object-cover"
            />
          </div>
        </div>
        <p className="text-xs text-slate-300">Email & Password Authentication Only</p>
      </div>

      {/* Right Multi-step Form */}
      <div className="flex flex-col justify-center px-4 py-8 sm:px-10 lg:col-span-7">
        <div className="mx-auto w-full max-w-xl space-y-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>

          <div>
            <h2 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Create your NearJob account
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Select your role below and follow the 3 quick steps.
            </p>
          </div>

          {/* Role Selector Cards */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setRole('student')
                setStep(0)
                setErrorMsg('')
              }}
              className={cn(
                'flex flex-col items-start rounded-card border p-4 text-left transition-all',
                role === 'student'
                  ? 'border-teal-500 bg-teal-500/10 ring-2 ring-teal-500/20'
                  : 'border-border bg-surface hover:bg-surface-elevated'
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-teal-500 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <p className="mt-3 font-heading text-sm font-bold text-text-main">I’m a Student</p>
              <p className="text-xs text-text-muted">Find shifts around classes</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('employer')
                setStep(0)
                setErrorMsg('')
              }}
              className={cn(
                'flex flex-col items-start rounded-card border p-4 text-left transition-all',
                role === 'employer'
                  ? 'border-teal-500 bg-teal-500/10 ring-2 ring-teal-500/20'
                  : 'border-border bg-surface hover:bg-surface-elevated'
              )}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-navy text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <p className="mt-3 font-heading text-sm font-bold text-text-main">I’m an Employer</p>
              <p className="text-xs text-text-muted">Hire verified local talent</p>
            </button>
          </div>

          <Stepper steps={steps} currentStep={step} />

          <Card className="p-6 space-y-5">
            {errorMsg && (
              <div className="rounded-control border border-danger/30 bg-danger/10 px-4 py-2.5 text-xs font-semibold text-danger">
                {errorMsg}
              </div>
            )}

            {/* STEP 0: ACCOUNT */}
            {step === 0 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Email Address</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={role === 'student' ? 'name@college.edu' : 'hiring@yourshop.in'}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Create Password</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="space-y-1 pt-1">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={cn(
                              'h-1.5 rounded-full transition-colors',
                              bar <= strength.score ? strength.color : 'bg-border'
                            )}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-medium text-text-muted">
                        Password strength: <strong className="text-text-main">{strength.label}</strong>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 1: STUDENT BASIC PROFILE */}
            {step === 1 && role === 'student' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-text-main">Full Name</label>
                  <Input value={stuName} onChange={(e) => setStuName(e.target.value)} placeholder="Aarav Sharma" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">College / University</label>
                  <Input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Anna University, Chennai" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Degree & Branch</label>
                  <Input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="B.Sc. Computer Science" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Current Year</label>
                  <Input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2nd Year" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Place / District (Tamil Nadu)</label>
                  <Input value={stuArea} onChange={(e) => setStuArea(e.target.value)} placeholder="Anna Nagar, Chennai" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-text-main">Phone Number</label>
                  <Input value={stuPhone} onChange={(e) => setStuPhone(e.target.value)} placeholder="+91 99001 12345" />
                </div>
              </div>
            )}

            {/* STEP 2: STUDENT SKILLS & AVAILABILITY */}
            {step === 2 && role === 'student' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-text-main">Select Your Skills</label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_SKILLS.map((skill) => {
                      const active = skills.includes(skill)
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                            active
                              ? 'border-teal-500 bg-teal-500 text-white'
                              : 'border-border bg-surface-elevated text-text-main hover:border-teal-500/50'
                          )}
                        >
                          {active && <Check className="mr-1 inline h-3 w-3" />}
                          {skill}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-text-main">Preferred Shift Style</label>
                  <div className="flex flex-wrap gap-2">
                    {['Morning Shifts', 'Afternoon Shifts', 'Evening Shifts', 'Weekends'].map(
                      (slot) => {
                        const active = prefSlots.includes(slot)
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => togglePrefSlot(slot)}
                            className={cn(
                              'rounded-control border px-3.5 py-2 text-xs font-semibold transition-colors',
                              active
                                ? 'border-navy bg-navy text-white dark:border-teal-500 dark:bg-teal-500 dark:text-navy-900'
                                : 'border-border bg-surface text-text-muted'
                            )}
                          >
                            {slot}
                          </button>
                        )
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1: EMPLOYER BUSINESS DETAILS */}
            {step === 1 && role === 'employer' && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Business Name</label>
                    <Input value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Third Wave Roastery" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Business Type</label>
                    <Input value={bizType} onChange={(e) => setBizType(e.target.value)} placeholder="Cafe / Tuition / Retail" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">Contact Phone</label>
                  <Input value={bizPhone} onChange={(e) => setBizPhone(e.target.value)} placeholder="+91 98450 11223" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main">About Your Business</label>
                  <Textarea
                    rows={3}
                    value={bizDescription}
                    onChange={(e) => setBizDescription(e.target.value)}
                    placeholder="Briefly describe your store, coaching center, or event company..."
                  />
                </div>
              </div>
            )}

            {/* STEP 2: EMPLOYER LOCATION */}
            {step === 2 && role === 'employer' && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Place / City (Tamil Nadu)</label>
                    <Input value={bizArea} onChange={(e) => setBizArea(e.target.value)} placeholder="T. Nagar, Chennai" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main">Street Address</label>
                    <Input value={bizAddress} onChange={(e) => setBizAddress(e.target.value)} placeholder="Usman Road, T. Nagar, Chennai" />
                  </div>
                </div>
                <p className="rounded-control border border-border bg-surface-elevated px-4 py-3 text-xs text-text-muted">
                  Students will find your openings by searching for your neighborhood or place name.
                </p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
              {step > 0 ? (
                <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 2 ? (
                <Button type="button" variant="accent" onClick={handleNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="button" variant="shimmer" disabled={submitting} onClick={handleComplete}>
                  {submitting ? 'Creating Account...' : 'Complete Registration'}
                </Button>
              )}
            </div>
          </Card>

          <p className="text-center text-sm text-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-teal-600 hover:underline dark:text-teal-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
