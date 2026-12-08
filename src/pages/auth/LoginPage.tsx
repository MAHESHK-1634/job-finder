import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { loginWithEmail } from '@/services/authService'
import { useApp } from '@/context/AppContext'
import { UserRole } from '@/types'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const { setAuthUser } = useApp()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  })

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const user = await loginWithEmail({
        email: values.email,
        password: values.password,
      })
      setAuthUser(user)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(
        user.role === 'student' ? '/student' : user.role === 'employer' ? '/employer' : '/admin'
      )
    } catch {
      toast.error('Invalid email or password')
    }
  }

  const fillDemo = async (role: UserRole) => {
    const creds: Record<UserRole, { email: string; password: string }> = {
      student: { email: 'student@gmail.com', password: 'student@123' },
      employer: { email: 'employe@gmail.com', password: 'employe@123' },
      admin: { email: 'admin@gmail.com', password: 'admin@123' },
    }
    const { email, password } = creds[role]
    setValue('email', email)
    setValue('password', password)
    try {
      const user = await loginWithEmail({
        email,
        password,
        role,
      })
      setAuthUser(user)
      toast.success(`Signed in as ${user.name} (${role})`)
      navigate(role === 'student' ? '/student' : role === 'employer' ? '/employer' : '/admin')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Firebase login failed. Check Auth settings.')
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2 bg-background">
      {/* Left Split Visual Panel */}
      <div className="hero-gradient relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -left-20 top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-12 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />

        <BrandLogo light />

        <div className="relative z-10 space-y-6 max-w-md">
          <h1 className="font-heading text-4xl font-extrabold leading-tight">
            Part-time student jobs across Tamil Nadu.
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">
            Sign in with your email and password to view matched neighborhood shifts, message
            verified employers, or manage your active job postings.
          </p>

          <div className="overflow-hidden rounded-[22px] border border-white/20 shadow-float">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
              alt="Students smiling and working together"
              className="h-52 w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs text-teal-100">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-300" />
              Verified local businesses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-teal-300" />
              Flexible part-time shifts
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-300">© {new Date().getFullYear()} NearJob</p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <BrandLogo />
          </div>

          <div>
            <h2 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Welcome back
            </h2>
            <p className="mt-1.5 text-sm text-text-muted">
              Sign in with your email and password to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-semibold text-text-main">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@campus.edu"
                  className="pl-10"
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-semibold text-text-main">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-teal-600 hover:underline dark:text-teal-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="pl-10 pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border accent-teal-500"
                {...register('rememberMe')}
              />
              Keep me signed in on this device
            </label>

            <Button type="submit" variant="shimmer" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {/* Instant Demo Access */}
          <div className="rounded-card border border-border bg-surface p-4 shadow-soft space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              1-Click Demo Account Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => fillDemo('student')}>
                Student
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => fillDemo('employer')}>
                Employer
              </Button>
            </div>
          </div>

          <div className="space-y-2 text-center text-sm text-text-muted">
            <p>
              New to NearJob?{' '}
              <Link to="/register" className="font-semibold text-teal-600 hover:underline dark:text-teal-300">
                Create an account
              </Link>
            </p>
            <p className="text-xs">
              Platform Administrator?{' '}
              <Link to="/admin/login" className="font-semibold text-navy hover:underline dark:text-teal-300">
                Admin Console Login →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
