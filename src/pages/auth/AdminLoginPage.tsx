import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldAlert, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { loginWithEmail, logoutUser } from '@/services/authService'
import { useApp } from '@/context/AppContext'

const adminLoginSchema = z.object({
  email: z.string().email('Enter a valid administrator email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type AdminLoginValues = z.infer<typeof adminLoginSchema>

export function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const { setAuthUser } = useApp()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: AdminLoginValues) => {
    setErrorMsg('')
    try {
      const user = await loginWithEmail({
        email: values.email,
        password: values.password,
        role: values.email.trim().toLowerCase() === 'admin@gmail.com' ? 'admin' : undefined,
      })

      if (user.role !== 'admin') {
        await logoutUser()
        setAuthUser(null)
        const msg = 'Access denied. This portal is restricted to NearJob administrators only.'
        setErrorMsg(msg)
        toast.error(msg)
        return
      }

      setAuthUser(user)
      toast.success(`Welcome to Admin Console, ${user.name}`)
      navigate('/admin', { replace: true })
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message.includes('auth/')
          ? 'Invalid administrator email or password.'
          : err instanceof Error
            ? err.message
            : 'Unable to sign in to Admin Console.'
      setErrorMsg(msg)
      toast.error(msg)
    }
  }

  const fillAdminDemo = () => {
    setValue('email', 'admin@gmail.com', { shouldValidate: true })
    setValue('password', 'admin@123', { shouldValidate: true })
    setErrorMsg('')
  }

  return (
    <div className="hero-gradient relative flex min-h-screen flex-col justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo light />
          <Badge variant="amber" className="border border-amber-300/30 bg-amber-400/20 text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Access
          </Badge>
        </div>

        <Card className="border-t-4 border-t-teal-500 p-6 shadow-float sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-heading text-2xl font-extrabold text-text-main sm:text-3xl">
              Admin Console Sign In
            </h1>
            <p className="text-sm text-text-muted">
              Sign in with your NearJob administrator credentials to moderate Tamil Nadu jobs, reports, and analytics.
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-control border border-danger/40 bg-danger/10 p-3 text-xs font-medium text-danger">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="text-sm font-semibold text-text-main">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <Input
                  id="admin-email"
                  type="email"
                  placeholder="admin@gmail.com"
                  className="pl-10"
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="admin-password" className="text-sm font-semibold text-text-main">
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
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter admin password"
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

            <Button type="submit" variant="shimmer" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Verifying credentials...' : 'Sign In to Admin Console'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-muted">
            <button
              type="button"
              onClick={fillAdminDemo}
              className="font-semibold text-teal-600 hover:underline dark:text-teal-300"
            >
              Fill demo admin credentials
            </button>
            <Link to="/login" className="font-semibold text-text-main hover:text-teal-600">
              Student / Employer Login →
            </Link>
          </div>
        </Card>

        <p className="text-center text-xs text-slate-300">
          <Link to="/" className="hover:text-white underline underline-offset-4">
            ← Return to NearJob Tamil Nadu Home
          </Link>
        </p>
      </div>
    </div>
  )
}
