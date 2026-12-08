import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { Application, ApplicationStatus, Student } from '@/types'
import { dedupeById, firestore, stripUndefined } from '@/lib/firebase'
import { formatCurrency } from '@/lib/utils'

function sortByAppliedDesc(apps: Application[]): Application[] {
  return apps.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
}

export async function getStudentApplications(studentId: string): Promise<Application[]> {
  if (!studentId) return []
  const q = query(
    collection(firestore, 'applications'),
    where('studentId', '==', studentId),
    limit(150)
  )
  const snap = await getDocs(q)
  return sortByAppliedDesc(
    dedupeById(snap.docs.map((d) => ({ ...(d.data() as Application), id: d.id })))
  )
}

export async function getEmployerApplications(employerId: string): Promise<Application[]> {
  if (!employerId) return []
  const q = query(
    collection(firestore, 'applications'),
    where('employerId', '==', employerId),
    limit(150)
  )
  const snap = await getDocs(q)
  return sortByAppliedDesc(
    dedupeById(snap.docs.map((d) => ({ ...(d.data() as Application), id: d.id })))
  )
}

export async function applyToJob(
  jobId: string,
  studentId: string,
  coverNote: string
): Promise<Application> {
  const [jobSnap, studentSnap] = await Promise.all([
    getDoc(doc(firestore, 'jobs', jobId)),
    getDoc(doc(firestore, 'students', studentId)),
  ])
  if (!jobSnap.exists()) throw new Error('Job not found')
  const job = { ...(jobSnap.data() as Record<string, unknown>), id: jobSnap.id } as {
    id: string
    title: string
    employerId: string
    employerName: string
    employerLogo: string
    payAmount: number
    payPeriod: 'hour' | 'shift' | 'day' | 'task'
    timing: string
    area: string
  }

  // Deterministic composite ID guarantees zero duplicate applications for the same job & student
  const deterministicId = `${jobId}_${studentId}`
  const existingSnap = await getDoc(doc(firestore, 'applications', deterministicId))
  if (existingSnap.exists()) {
    return { ...(existingSnap.data() as Application), id: existingSnap.id }
  }

  const studentData = studentSnap.exists() ? (studentSnap.data() as Student) : null
  const newApp: Application = {
    id: deterministicId,
    jobId: job.id,
    jobTitle: job.title,
    employerId: job.employerId,
    employerName: job.employerName,
    employerLogo: job.employerLogo,
    studentId,
    studentName: studentData?.name ?? 'NearJob Student',
    studentAvatar:
      studentData?.avatar ??
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    studentCollege: studentData
      ? `${studentData.college} · ${studentData.year} ${studentData.degree}`
      : 'Tamil Nadu College Student',
    studentSkills: studentData?.skills ?? [],
    status: 'applied',
    appliedAt: new Date().toISOString(),
    coverNote,
    paySummary: formatCurrency(Number(job.payAmount ?? 0), job.payPeriod ?? 'hour'),
    timing: job.timing,
    area: job.area,
    timeline: [
      {
        label: 'Application Submitted',
        date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        completed: true,
        note: 'Sent directly to employer inbox',
      },
      { label: 'Reviewed by Employer', date: 'Pending', completed: false },
      { label: 'Final Decision', date: 'Pending', completed: false },
    ],
  }

  await Promise.all([
    setDoc(doc(firestore, 'applications', deterministicId), stripUndefined(newApp)),
    updateDoc(doc(firestore, 'jobs', jobId), { applicantsCount: increment(1) }),
    // Create deterministic conversation thread if not already open
    setDoc(
      doc(firestore, 'conversations', `${job.employerId}_${studentId}_${jobId}`),
      stripUndefined({
        id: `${job.employerId}_${studentId}_${jobId}`,
        studentId,
        studentName: newApp.studentName,
        studentAvatar: newApp.studentAvatar,
        employerId: job.employerId,
        employerName: job.employerName,
        employerLogo: job.employerLogo,
        jobTitle: job.title,
        lastMessage: `Applied: ${coverNote.slice(0, 80)}`,
        lastTimestamp: 'Just now',
        unreadCount: 1,
      }),
      { merge: true }
    ),
  ])

  return newApp
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
): Promise<void> {
  const ref = doc(firestore, 'applications', applicationId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const app = snap.data() as Application
  const timeline = [
    ...(app.timeline ?? []).map((t) => ({ ...t, completed: true })),
    {
      label: status === 'accepted' ? 'Offer Accepted — Shift Confirmed' : 'Application Declined',
      date: 'Just now',
      completed: true,
    },
  ]
  await updateDoc(ref, { status, timeline })
}

export async function reportJob(
  jobId: string,
  reportedBy: string,
  reason: string,
  details: string
): Promise<void> {
  const jobSnap = await getDoc(doc(firestore, 'jobs', jobId))
  const jobTitle = jobSnap.exists() ? String((jobSnap.data() as { title?: string }).title ?? 'Job Listing') : 'Job Listing'
  const id = `rep-${Date.now()}`
  await setDoc(
    doc(firestore, 'reports', id),
    stripUndefined({
      id,
      targetType: 'job',
      targetId: jobId,
      targetTitle: jobTitle,
      reportedBy,
      reason,
      details,
      status: 'open',
      createdAt: new Date().toISOString().split('T')[0],
    })
  )
}
