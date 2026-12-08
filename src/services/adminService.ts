import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import {
  Application,
  Employer,
  NotificationItem,
  ReportItem,
  Student,
  UserRole,
} from '@/types'
import { dedupeById, firestore } from '@/lib/firebase'

export async function getNotifications(role: UserRole): Promise<NotificationItem[]> {
  const q = query(collection(firestore, 'notifications'), where('userRole', '==', role), limit(50))
  const snap = await getDocs(q)
  return dedupeById(snap.docs.map((d) => ({ ...(d.data() as NotificationItem), id: d.id })))
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(firestore, 'notifications', id), { read: true })
}

export async function markAllNotificationsRead(role: UserRole): Promise<void> {
  const q = query(collection(firestore, 'notifications'), where('userRole', '==', role))
  const snap = await getDocs(q)
  const batch = writeBatch(firestore)
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
  await batch.commit()
}

export async function getAllStudents(): Promise<Student[]> {
  const snap = await getDocs(query(collection(firestore, 'students'), limit(250)))
  return dedupeById(
    snap.docs.map((d) => {
      const data = d.data() as Student & { password?: string }
      const { password: _pw, ...safe } = data
      void _pw
      return { ...safe, id: d.id }
    })
  )
}

export async function getAllEmployers(): Promise<Employer[]> {
  const snap = await getDocs(query(collection(firestore, 'employers'), limit(250)))
  return dedupeById(
    snap.docs.map((d) => {
      const data = d.data() as Employer & { password?: string }
      const { password: _pw, ...safe } = data
      void _pw
      return { ...safe, id: d.id }
    })
  )
}

export async function getAllApplicationsForAdmin(): Promise<Application[]> {
  const snap = await getDocs(query(collection(firestore, 'applications'), limit(300)))
  return dedupeById(snap.docs.map((d) => ({ ...(d.data() as Application), id: d.id })))
}

export async function toggleUserStatus(type: 'student' | 'employer', id: string): Promise<void> {
  const col = type === 'student' ? 'students' : 'employers'
  const ref = doc(firestore, col, id)
  const snap = await getDoc(ref)
  if (!snap.exists()) return
  const current = (snap.data() as { status?: 'active' | 'suspended' }).status ?? 'active'
  await updateDoc(ref, { status: current === 'active' ? 'suspended' : 'active' })
}

export async function deleteUser(type: 'student' | 'employer', id: string): Promise<void> {
  const col = type === 'student' ? 'students' : 'employers'
  await deleteDoc(doc(firestore, col, id))
}

export async function getReports(): Promise<ReportItem[]> {
  const snap = await getDocs(query(collection(firestore, 'reports'), limit(150)))
  return dedupeById(snap.docs.map((d) => ({ ...(d.data() as ReportItem), id: d.id })))
}

export async function resolveReport(id: string, status: 'resolved' | 'dismissed'): Promise<void> {
  await updateDoc(doc(firestore, 'reports', id), { status })
}

export async function deleteReview(id: string): Promise<void> {
  await deleteDoc(doc(firestore, 'reviews', id))
}
