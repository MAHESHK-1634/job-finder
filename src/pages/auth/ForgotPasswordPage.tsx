import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { sendPasswordReset } from '@/services/authService'

const resetSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

export function ForgotPasswordPage() {
  const [sentEmail, setSentEmail] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({
    resolver: zodResolver(resetSchema),
  })

  const onSubmit = async (data: { email: string }) => {
    await sendPasswordReset(data.email)
    setSentEmail(data.email)
    toast.success('Password reset instructions sent!')
  }

  return (
    <div className="hero-gradient flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-6 shadow-float">
        <BrandLogo />

        {sentEmail ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="font-heading text-xl font-bold text-text-main">Check your inbox</h2>
            <p className="text-sm text-text-muted">
              We sent password reset instructions to <strong className="text-text-main">{sentEmail}</strong>.
            </p>
            <Link to="/login" className="block pt-2">
              <Button variant="accent" className="w-full">
                Return to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-text-main">
                Reset your password
              </h1>
              <p className="mt-1.5 text-sm text-text-muted">
                Enter your registered email and we’ll send you a reset link.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-text-main">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <Input
                    type="email"
                    placeholder="you@campus.edu"
                    className="pl-10"
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
              </div>

              <Button type="submit" variant="accent" size="lg" disabled={isSubmitting} className="w-full">
                {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
              </Button>
            </form>

            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </>
        )}
      </Card>
    </div>
  )
}
