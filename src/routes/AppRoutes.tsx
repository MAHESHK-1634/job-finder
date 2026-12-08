import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

// Public & Auth
import { LandingPage } from '@/pages/public/LandingPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { FaqPage } from '@/pages/public/FaqPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'

// Student Portal
import { StudentDashboard } from '@/pages/student/StudentDashboard'
import { FindJobsPage } from '@/pages/student/FindJobsPage'
import { JobDetailsPage } from '@/pages/student/JobDetailsPage'
import { MyApplicationsPage } from '@/pages/student/MyApplicationsPage'
import { SavedJobsPage } from '@/pages/student/SavedJobsPage'
import { StudentMessagesPage } from '@/pages/student/StudentMessagesPage'
import { StudentNotificationsPage } from '@/pages/student/StudentNotificationsPage'
import { StudentProfilePage } from '@/pages/student/StudentProfilePage'

// Employer Portal
import { EmployerDashboard } from '@/pages/employer/EmployerDashboard'
import { PostJobPage } from '@/pages/employer/PostJobPage'
import { MyJobsPage } from '@/pages/employer/MyJobsPage'
import { ApplicantsPage } from '@/pages/employer/ApplicantsPage'
import { EmployerMessagesPage } from '@/pages/employer/EmployerMessagesPage'
import { BusinessProfilePage } from '@/pages/employer/BusinessProfilePage'
import { EmployerStudentReviewsPage } from '@/pages/employer/EmployerStudentReviewsPage'
import { EmployerSettingsPage } from '@/pages/employer/EmployerSettingsPage'

// Admin Dashboard
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage'
import { UserManagementPage } from '@/pages/admin/UserManagementPage'
import { JobModerationPage } from '@/pages/admin/JobModerationPage'
import { ReportsModerationPage } from '@/pages/admin/ReportsModerationPage'
import { ReviewsModerationPage } from '@/pages/admin/ReviewsModerationPage'
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
        </Route>

        {/* Auth Pages */}
        <Route path="/login" element={<LoginPage />} />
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
        </Route>

        {/* Admin Dashboard */}
        <Route path="/admin" element={<DashboardLayout role="admin" />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="jobs" element={<JobModerationPage />} />
          <Route path="reports" element={<ReportsModerationPage />} />
          <Route path="reviews" element={<ReviewsModerationPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
