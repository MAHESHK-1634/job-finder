export type UserRole = 'student' | 'employer' | 'admin'

export type JobStatus = 'active' | 'pending' | 'closed' | 'expired' | 'flagged'
export type PayPeriod = 'hour' | 'shift' | 'day' | 'task'
export type ApplicationStatus = 'applied' | 'shortlisted' | 'accepted' | 'rejected'
export type VerificationStatus = 'verified' | 'pending' | 'rejected'
export type AvailabilityState = 'free' | 'class' | 'busy'

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  iconName: string
  image: string
  activeJobsCount: number
  isActive: boolean
}

export interface Employer {
  id: string
  name: string
  businessType: string
  logo: string
  coverImage?: string
  email: string
  phone: string
  address: string
  area: string
  district?: string
  lat: number
  lng: number
  rating: number
  reviewCount: number
  verified: boolean
  verificationStatus: VerificationStatus
  submittedDocs?: string[]
  description: string
  joinedAt: string
  status: 'active' | 'suspended'
  totalHires: number
}

export interface Student {
  id: string
  name: string
  email: string
  phone: string
  avatar: string
  college: string
  degree: string
  year: string
  area: string
  lat: number
  lng: number
  skills: string[]
  bio: string
  resumeName?: string
  rating: number
  completedJobs: number
  status: 'active' | 'suspended'
  joinedAt: string
  availability: Record<string, Record<string, AvailabilityState>>
}

export interface Job {
  id: string
  title: string
  employerId: string
  employerName: string
  employerLogo: string
  employerVerified: boolean
  employerRating: number
  categoryId: string
  categoryName: string
  jobType: string
  description: string
  responsibilities: string[]
  requiredSkills: string[]
  payAmount: number
  payPeriod: PayPeriod
  address: string
  area: string
  district?: string
  lat: number
  lng: number
  distanceKm: number
  timing: string
  workingDays: string[]
  startDate: string
  closingDate: string
  openings: number
  applicantsCount: number
  isUrgent: boolean
  matchScore: number
  status: JobStatus
  postedAt: string
  image?: string
}

export interface ApplicationTimelineEvent {
  label: string
  date: string
  completed: boolean
  note?: string
}

export interface Application {
  id: string
  jobId: string
  jobTitle: string
  employerId: string
  employerName: string
  employerLogo: string
  studentId: string
  studentName: string
  studentAvatar: string
  studentCollege: string
  studentSkills: string[]
  status: ApplicationStatus
  appliedAt: string
  coverNote: string
  paySummary: string
  timing: string
  area: string
  timeline: ApplicationTimelineEvent[]
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  senderRole: UserRole
  text: string
  timestamp: string
  attachment?: string
}

export interface Conversation {
  id: string
  studentId: string
  studentName: string
  studentAvatar: string
  employerId: string
  employerName: string
  employerLogo: string
  jobTitle: string
  lastMessage: string
  lastTimestamp: string
  unreadCount: number
}

export interface Review {
  id: string
  targetId: string
  targetType: 'employer' | 'student'
  targetName: string
  authorId: string
  authorName: string
  authorAvatar: string
  jobTitle: string
  rating: number
  comment: string
  createdAt: string
  isReported?: boolean
}

export interface NotificationItem {
  id: string
  userRole: UserRole
  type: 'match' | 'application' | 'message' | 'reminder' | 'system'
  title: string
  description: string
  timestamp: string
  read: boolean
  link?: string
}

export interface ReportItem {
  id: string
  targetType: 'job' | 'employer' | 'student' | 'review'
  targetId: string
  targetTitle: string
  reportedBy: string
  reason: string
  details: string
  status: 'open' | 'resolved' | 'dismissed'
  createdAt: string
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string
  area?: string
}

export interface PlatformSettings {
  platformName: string
  tagline: string
  supportEmail: string
  supportPhone: string
  defaultSearchRadiusKm: number
  maxJobOpenings: number
  requireEmployerVerification: boolean
  enableAutoModeration: boolean
  maintenanceMode: boolean
}
