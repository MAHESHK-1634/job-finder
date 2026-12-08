import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { Job, JobStatus } from '@/types'
import { dedupeById, firestore, stripUndefined } from '@/lib/firebase'

export interface JobFilters {
  query?: string
  location?: string
  categoryId?: string
  hoursWindow?: string
  maxDistanceKm?: number
  minPay?: number
  jobType?: string
  urgentOnly?: boolean
  sortBy?: 'match' | 'distance' | 'pay' | 'newest' | 'openings'
}

function matchesHoursWindow(job: Job, hoursWindow: string): boolean {
  const t = job.timing.toLowerCase()
  const jt = job.jobType.toLowerCase()
  switch (hoursWindow) {
    case 'morning':
      return jt.includes('morning') || /\b(6:|7:|8:|9:|10:|11:).*am/.test(t)
    case 'afternoon':
      return /\b(12:00 pm|1:|2:|3:|4:).*pm/.test(t) || jt.includes('part-time')
    case 'evening':
      return jt.includes('evening') || /\b(5:|6:|7:|8:|9:|10:).*pm/.test(t)
    case 'flexible':
      return jt.includes('flexible') || jt.includes('weekend') || jt.includes('event') || t.includes('flexible')
    default:
      return true
  }
}

function normalizeJobDoc(id: string, data: Record<string, unknown>): Job {
  const raw = data as Partial<Job>
  return {
    id,
    title: raw.title ?? '',
    employerId: raw.employerId ?? '',
    employerName: raw.employerName ?? '',
    employerLogo:
      raw.employerLogo ??
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
    employerVerified: raw.employerVerified ?? true,
    employerRating: raw.employerRating ?? 4.8,
    categoryId: raw.categoryId ?? 'cat-custom',
    categoryName: raw.categoryName ?? 'General',
    jobType: raw.jobType ?? 'Part-Time',
    description: raw.description ?? '',
    responsibilities: Array.isArray(raw.responsibilities) ? raw.responsibilities : [],
    requiredSkills: Array.isArray(raw.requiredSkills) ? raw.requiredSkills : [],
    payAmount: Number(raw.payAmount ?? 0),
    payPeriod: raw.payPeriod ?? 'hour',
    address: raw.address ?? '',
    area: raw.area ?? '',
    district: raw.district,
    lat: Number(raw.lat ?? 13.0827),
    lng: Number(raw.lng ?? 80.2707),
    distanceKm: Number(raw.distanceKm ?? 2.0),
    timing: raw.timing ?? '',
    workingDays: Array.isArray(raw.workingDays) ? raw.workingDays : [],
    startDate: raw.startDate ?? '',
    closingDate: raw.closingDate ?? '',
    openings: Number(raw.openings ?? 1),
    applicantsCount: Number(raw.applicantsCount ?? 0),
    isUrgent: Boolean(raw.isUrgent),
    matchScore: Number(raw.matchScore ?? 90),
    status: raw.status ?? 'active',
    postedAt: raw.postedAt ?? new Date().toISOString(),
  }
}

export async function getJobs(filters?: JobFilters): Promise<Job[]> {
  const q = query(
    collection(firestore, 'jobs'),
    where('status', '==', 'active'),
    limit(150)
  )
  const snap = await getDocs(q)
  let list = dedupeById(
    snap.docs.map((d) => normalizeJobDoc(d.id, d.data() as Record<string, unknown>))
  )

  if (filters?.query) {
    const q = filters.query.toLowerCase()
    list = list.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.employerName.toLowerCase().includes(q) ||
        j.categoryName.toLowerCase().includes(q) ||
        j.area.toLowerCase().includes(q) ||
        (j.district ?? '').toLowerCase().includes(q) ||
        j.requiredSkills.some((s) => s.toLowerCase().includes(q))
    )
  }

  if (filters?.location && filters.location !== 'all') {
    const loc = filters.location.toLowerCase()
    list = list.filter(
      (j) =>
        j.area.toLowerCase().includes(loc) ||
        (j.district ?? '').toLowerCase().includes(loc) ||
        j.address.toLowerCase().includes(loc)
    )
  }

  if (filters?.categoryId && filters.categoryId !== 'all') {
    list = list.filter((j) => j.categoryId === filters.categoryId)
  }

  if (filters?.hoursWindow && filters.hoursWindow !== 'all') {
    list = list.filter((j) => matchesHoursWindow(j, filters.hoursWindow!))
  }

  if (filters?.minPay) {
    list = list.filter((j) => j.payAmount >= filters.minPay!)
  }

  if (filters?.jobType && filters.jobType !== 'all') {
    list = list.filter((j) => j.jobType === filters.jobType)
  }

  if (filters?.urgentOnly) {
    list = list.filter((j) => j.isUrgent)
  }

  switch (filters?.sortBy) {
    case 'pay':
      list.sort((a, b) => b.payAmount - a.payAmount)
      break
    case 'openings':
      list.sort((a, b) => b.openings - a.openings)
      break
    case 'newest':
      list.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
      break
    case 'match':
    default:
      list.sort((a, b) => b.matchScore - a.matchScore)
      break
  }

  return list
}

export async function getAllJobsForAdmin(): Promise<Job[]> {
  const snap = await getDocs(query(collection(firestore, 'jobs'), limit(250)))
  return dedupeById(
    snap.docs.map((d) => normalizeJobDoc(d.id, d.data() as Record<string, unknown>))
  ).sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
}

export async function getEmployerJobs(employerId: string): Promise<Job[]> {
  const q = query(collection(firestore, 'jobs'), where('employerId', '==', employerId), limit(100))
  const snap = await getDocs(q)
  return dedupeById(
    snap.docs.map((d) => normalizeJobDoc(d.id, d.data() as Record<string, unknown>))
  ).sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
}

export async function getJobById(id: string): Promise<Job | undefined> {
  const snap = await getDoc(doc(firestore, 'jobs', id))
  if (!snap.exists()) return undefined
  return normalizeJobDoc(snap.id, snap.data() as Record<string, unknown>)
}

export async function getSimilarJobs(job: Job): Promise<Job[]> {
  const active = await getJobs()
  return active
    .filter(
      (j) =>
        j.id !== job.id &&
        (j.categoryId === job.categoryId || j.area === job.area || (job.district && j.district === job.district))
    )
    .slice(0, 3)
}

export async function createJob(
  newJob: Omit<Job, 'id' | 'postedAt' | 'applicantsCount' | 'matchScore' | 'distanceKm'>
): Promise<Job> {
  const payload = stripUndefined({
    ...newJob,
    postedAt: new Date().toISOString(),
    applicantsCount: 0,
    matchScore: 90,
    distanceKm: 2.0,
  })
  const docRef = await addDoc(collection(firestore, 'jobs'), payload)
  return { ...payload, id: docRef.id } as Job
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<void> {
  await updateDoc(doc(firestore, 'jobs', jobId), { status })
}

export async function updateJobDetails(jobId: string, patch: Partial<Job>): Promise<void> {
  await updateDoc(doc(firestore, 'jobs', jobId), stripUndefined(patch as Record<string, unknown>))
}

export async function deleteJob(jobId: string): Promise<void> {
  await deleteDoc(doc(firestore, 'jobs', jobId))
}

export async function getSavedJobIdsForUser(userId: string): Promise<string[]> {
  if (!userId) return []
  const snap = await getDoc(doc(firestore, 'users', userId))
  if (!snap.exists()) return []
  const data = snap.data() as { savedJobIds?: string[] }
  return Array.from(new Set(data.savedJobIds ?? []))
}

export async function toggleSavedJob(jobId: string, userId?: string): Promise<string[]> {
  if (!userId) return []
  const current = await getSavedJobIdsForUser(userId)
  const next = current.includes(jobId)
    ? current.filter((id) => id !== jobId)
    : [...current, jobId]
  await setDoc(doc(firestore, 'users', userId), { savedJobIds: next }, { merge: true })
  return next
}
