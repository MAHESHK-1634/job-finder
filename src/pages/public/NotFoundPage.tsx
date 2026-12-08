import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Compass, Home, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-16 sm:px-6">
      <Card className="w-full border-t-4 border-t-teal-500 p-6 text-center shadow-card sm:p-10 space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy/10 text-navy dark:bg-teal-500/15 dark:text-teal-300">
          <Compass className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <Badge variant="amber">404 · Page Not Found</Badge>
          <h1 className="font-heading text-3xl font-extrabold text-text-main sm:text-4xl">
            We couldn’t find that page
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-text-muted">
            The link may have moved or been mistyped. Explore active part-time shifts across Tamil Nadu or return to the NearJob home page.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button variant="outline" onClick={() => navigate(-1)} className="w-full sm:w-auto">
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="default" className="w-full sm:w-auto">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link to="/student/find-jobs" className="w-full sm:w-auto">
            <Button variant="accent" className="w-full sm:w-auto">
              <Search className="h-4 w-4" />
              Find Shifts
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
