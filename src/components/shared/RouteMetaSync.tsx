import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

interface RouteMeta {
  title: string
  description: string
  noIndex?: boolean
}

const DEFAULT_META: RouteMeta = {
  title: 'NearJob — Part-Time Student Jobs Across Tamil Nadu',
  description:
    'Discover verified part-time student shifts across all 38 districts of Tamil Nadu including Chennai, Coimbatore, Madurai, Trichy, Salem, and Vellore.',
}

const ROUTE_META_MAP: Record<string, RouteMeta> = {
  '/': DEFAULT_META,
  '/about': {
    title: 'About NearJob — Student Part-Time Work Network in Tamil Nadu',
    description:
      'Learn how NearJob connects Tamil Nadu college students with verified local businesses for safe, flexible part-time shifts.',
  },
  '/faq': {
    title: 'FAQ & Help Center — NearJob Tamil Nadu',
    description:
      'Answers to common questions about place-based job search, working hours, payouts, resumes, and Tamil Nadu employer hiring.',
  },
  '/contact': {
    title: 'Contact Support — NearJob Chennai & Tamil Nadu Desk',
    description:
      'Get in touch with our Tamil Nadu support team for student help, business partnerships, or safety reports.',
  },
  '/login': {
    title: 'Sign In — NearJob Tamil Nadu',
    description: 'Sign in with email and password to access your Student, Employer, or Admin portal.',
  },
  '/register': {
    title: 'Create Free Account — NearJob Tamil Nadu',
    description: 'Register free as a college student or local business in Tamil Nadu on NearJob.',
  },
  '/forgot-password': {
    title: 'Reset Password — NearJob',
    description: 'Request a Firebase password reset email for your NearJob account.',
    noIndex: true,
  },
  '/student': {
    title: 'Student Dashboard — NearJob',
    description: 'Track matched Tamil Nadu shifts, saved jobs, and applications.',
    noIndex: true,
  },
  '/student/find-jobs': {
    title: 'Find Part-Time Jobs in Tamil Nadu — NearJob',
    description:
      'Search part-time shifts in Chennai, Coimbatore, Madurai, Trichy, Salem, Vellore, and across Tamil Nadu by place, working hours, and pay.',
  },
  '/employer': {
    title: 'Employer Workspace — NearJob',
    description: 'Manage part-time job postings and inspect local student applicants.',
    noIndex: true,
  },
  '/employer/post-job': {
    title: 'Post a Part-Time Job — NearJob Employer Portal',
    description: 'Publish a shift across any of Tamil Nadu’s 38 districts in minutes.',
    noIndex: true,
  },
  '/employer/applicants': {
    title: 'Applicants & Resumes — NearJob Employer Portal',
    description: 'Review full student profiles, contact numbers, emails, skills, and resumes.',
    noIndex: true,
  },
  '/admin': {
    title: 'Admin Console — NearJob',
    description: 'Platform analytics, moderation queue, and user directory.',
    noIndex: true,
  },
  '/admin/login': {
    title: 'Admin Console Sign In — NearJob Tamil Nadu',
    description: 'Administrator sign-in for NearJob Tamil Nadu moderation and analytics.',
    noIndex: true,
  },
}

function setMetaTag(name: string, content: string, isProperty = false) {
  const attr = isProperty ? 'property' : 'name'
  let el = document.head.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function RouteMetaSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    const matched =
      ROUTE_META_MAP[pathname] ??
      (pathname.startsWith('/student/jobs/')
        ? {
            title: 'Shift Details & Application — NearJob Tamil Nadu',
            description: 'Inspect shift pay, working hours, skills, and apply on NearJob.',
          }
        : pathname.startsWith('/student') || pathname.startsWith('/employer') || pathname.startsWith('/admin')
          ? { ...DEFAULT_META, title: 'Portal — NearJob Tamil Nadu', noIndex: true }
          : {
              title: 'Page Not Found (404) — NearJob Tamil Nadu',
              description: 'The requested page could not be found on NearJob.',
              noIndex: true,
            })

    document.title = matched.title
    setMetaTag('description', matched.description)
    setMetaTag('robots', matched.noIndex ? 'noindex, nofollow' : 'index, follow')
    setMetaTag('og:title', matched.title, true)
    setMetaTag('og:description', matched.description, true)
    setMetaTag('twitter:title', matched.title)
    setMetaTag('twitter:description', matched.description)

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', `${window.location.origin}${pathname}`)
  }, [pathname])

  return null
}
