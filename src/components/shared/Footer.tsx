import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-border bg-navy text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo light />
            <p className="text-sm leading-relaxed text-slate-300">
              Connecting verified Tamil Nadu employers with local college students across Chennai, Coimbatore, Madurai, Trichy, Salem, and Vellore.
            </p>
            <div className="space-y-2 text-xs text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-400" />
                Anna Nagar & T. Nagar Hubs, Chennai, Tamil Nadu
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-teal-400" />
                support@nearjob.in
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-teal-400" />
                +91 44 4123 9800
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              For Students
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/student/find-jobs" className="hover:text-teal-300 transition-colors">
                  Browse Nearby Jobs
                </Link>
              </li>
              <li>
                <Link to="/student/saved" className="hover:text-teal-300 transition-colors">
                  Saved Shortlist
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-300 transition-colors">
                  Student Sign Up
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-teal-300 transition-colors">
                  Safety & Fair Pay FAQs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              For Employers
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/employer/post-job" className="hover:text-teal-300 transition-colors">
                  Post a Shift
                </Link>
              </li>
              <li>
                <Link to="/employer" className="hover:text-teal-300 transition-colors">
                  Employer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-300 transition-colors">
                  Get Verified Badge
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-300 transition-colors">
                  How Verification Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/about" className="hover:text-teal-300 transition-colors">
                  About NearJob
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-300 transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-300 transition-colors">
                  Portal Sign In
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-teal-300 transition-colors">
                  Admin Control Panel
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} NearJob Technologies. Exclusively for Tamil Nadu students & local businesses.</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-white">Terms</Link>
            <Link to="/about" className="hover:text-white">Privacy</Link>
            <Link to="/faq" className="hover:text-white">Trust & Safety</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
