import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { RouteMetaSync } from '@/components/shared/RouteMetaSync'

// Eagerly loaded landing page for fastest initial paint
import { LandingPage } from '@/pages/public/LandingPage'

// Lazy-loaded pages for optimal route splitting
const AboutPage = lazy(() => import('@/pages/public/AboutPage').then((m) => ({ default: m.AboutPage })))
const ContactPage = lazy(() => import('@/pages/public/ContactPage').then((m) => ({ default: m.ContactPage })))
const FaqPage = lazy(() => import('@/pages/public/FaqPage').then((m) => ({ default: m.FaqPage })))
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

// Auth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const AdminLoginPage = lazy(() => import('@/pages/auth/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })))

// Student Portal
const StudentDashboard = lazy(() => import('@/pages/student/StudentDashboard').then((m) => ({ default: m.StudentDashboard })))
const FindJobsPage = lazy(() => import('@/pages/student/FindJobsPage').then((m) => ({ default: m.FindJobsPage })))
const JobDetailsPage = lazy(() => import('@/pages/student/JobDetailsPage').then((m) => ({ default: m.JobDetailsPage })))
const MyApplicationsPage = lazy(() => import('@/pages/student/MyApplicationsPage').then((m) => ({ default: m.MyApplicationsPage })))
const SavedJobsPage = lazy(() => import('@/pages/student/SavedJobsPage').then((m) => ({ default: m.SavedJobsPage })))
const StudentMessagesPage = lazy(() => import('@/pages/student/StudentMessagesPage').then((m) => ({ default: m.StudentMessagesPage })))
const StudentNotificationsPage = lazy(() => import('@/pages/student/StudentNotificationsPage').then((m) => ({ default: m.StudentNotificationsPage })))
const StudentProfilePage = lazy(() => import('@/pages/student/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage })))

// Employer Portal
const EmployerDashboard = lazy(() => import('@/pages/employer/EmployerDashboard').then((m) => ({ default: m.EmployerDashboard })))
const PostJobPage = lazy(() => import('@/pages/employer/PostJobPage').then((m) => ({ default: m.PostJobPage })))
const MyJobsPage = lazy(() => import('@/pages/employer/MyJobsPage').then((m) => ({ default: m.MyJobsPage })))
const ApplicantsPage = lazy(() => import('@/pages/employer/ApplicantsPage').then((m) => ({ default: m.ApplicantsPage })))
const EmployerMessagesPage = lazy(() => import('@/pages/employer/EmployerMessagesPage').then((m) => ({ default: m.EmployerMessagesPage })))
const BusinessProfilePage = lazy(() => import('@/pages/employer/BusinessProfilePage').then((m) => ({ default: m.BusinessProfilePage })))
const EmployerStudentReviewsPage = lazy(() => import('@/pages/employer/EmployerStudentReviewsPage').then((m) => ({ default: m.EmployerStudentReviewsPage })))
const EmployerSettingsPage = lazy(() => import('@/pages/employer/EmployerSettingsPage').then((m) => ({ default: m.EmployerSettingsPage })))

// Admin Dashboard
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })))
const UserManagementPage = lazy(() => import('@/pages/admin/UserManagementPage').then((m) => ({ default: m.UserManagementPage })))
const JobModerationPage = lazy(() => import('@/pages/admin/JobModerationPage').then((m) => ({ default: m.JobModerationPage })))
const ReportsModerationPage = lazy(() => import('@/pages/admin/ReportsModerationPage').then((m) => ({ default: m.ReportsModerationPage })))
const ReviewsModerationPage = lazy(() => import('@/pages/admin/ReviewsModerationPage').then((m) => ({ default: m.ReviewsModerationPage })))
const AdminAnalyticsPage = lazy(() => import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <div className="flex items-center gap-3 rounded-full border border-border bg-surface px-5 py-2.5 shadow-soft">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-teal-500" />
        <span className="text-xs font-semibold text-text-muted">Loading NearJob...</span>
      </div>
    </div>
  )
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <RouteMetaSync />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth Pages */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Student Portal */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="find-jobs" element={<FindJobsPage />} />
            <Route path="jobs/:id" element={<JobDetailsPage />} />
            <Route path="applications" element={<MyApplicationsPage />} />
            <Route path="saved" element={<SavedJobsPage />} />
            <Route path="messages" element={<StudentMessagesPage />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Employer Portal */}
          <Route path="/employer" element={<DashboardLayout role="employer" />}>
            <Route index element={<EmployerDashboard />} />
            <Route path="post-job" element={<PostJobPage />} />
            <Route path="jobs" element={<MyJobsPage />} />
            <Route path="applicants" element={<ApplicantsPage />} />
            <Route path="messages" element={<EmployerMessagesPage />} />
            <Route path="profile" element={<BusinessProfilePage />} />
            <Route path="reviews" element={<EmployerStudentReviewsPage />} />
            <Route path="settings" element={<EmployerSettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Dashboard */}
          <Route path="/admin" element={<DashboardLayout role="admin" />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="jobs" element={<JobModerationPage />} />
            <Route path="reports" element={<ReportsModerationPage />} />
            <Route path="reviews" element={<ReviewsModerationPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}
