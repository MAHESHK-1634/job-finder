import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
import { AvailabilityState, Employer, Review, Student } from '@/types'
import { dedupeById, firestore, stripUndefined } from '@/lib/firebase'

export async function getStudentById(id: string): Promise<Student | null> {
  if (!id) return null
  const snap = await getDoc(doc(firestore, 'students', id))
  if (!snap.exists()) return null
  const data = snap.data() as Student & { password?: string }
  const { password: _pw, ...safe } = data
  void _pw
  return { ...safe, id: snap.id }
}

export async function updateStudentProfile(id: string, patch: Partial<Student>): Promise<Student> {
  const ref = doc(firestore, 'students', id)
  await setDoc(ref, stripUndefined(patch as Record<string, unknown>), { merge: true })
  if (patch.name || patch.area || patch.avatar) {
    await setDoc(
      doc(firestore, 'users', id),
      stripUndefined({ name: patch.name, area: patch.area, avatar: patch.avatar }),
      { merge: true }
    )
  }
  const updated = await getDoc(ref)
  return { ...(updated.data() as Student), id: updated.id }
}

export async function updateStudentAvailability(
  id: string,
  availability: Record<string, Record<string, AvailabilityState>>
): Promise<void> {
  await setDoc(doc(firestore, 'students', id), { availability }, { merge: true })
}

export async function getEmployerById(id: string): Promise<Employer | null> {
  if (!id) return null
  const snap = await getDoc(doc(firestore, 'employers', id))
  if (!snap.exists()) return null
  const data = snap.data() as Employer & { password?: string }
  const { password: _pw, ...safe } = data
  void _pw
  return { ...safe, id: snap.id }
}

export async function updateEmployerProfile(id: string, patch: Partial<Employer>): Promise<Employer> {
  const ref = doc(firestore, 'employers', id)
  await setDoc(ref, stripUndefined(patch as Record<string, unknown>), { merge: true })
  if (patch.name || patch.area || patch.logo) {
    await setDoc(
      doc(firestore, 'users', id),
      stripUndefined({ name: patch.name, area: patch.area, avatar: patch.logo }),
      { merge: true }
    )
  }
  const updated = await getDoc(ref)
  return { ...(updated.data() as Employer), id: updated.id }
}

export async function getReviews(filter?: {
  targetId?: string
  targetType?: 'employer' | 'student'
}): Promise<Review[]> {
  let snap
  if (filter?.targetId) {
    snap = await getDocs(
      query(collection(firestore, 'reviews'), where('targetId', '==', filter.targetId))
    )
  } else if (filter?.targetType) {
    snap = await getDocs(
      query(collection(firestore, 'reviews'), where('targetType', '==', filter.targetType))
    )
  } else {
    snap = await getDocs(collection(firestore, 'reviews'))
  }
  let list = dedupeById(snap.docs.map((d) => ({ ...(d.data() as Review), id: d.id })))
  if (filter?.targetId && filter?.targetType) {
    list = list.filter((r) => r.targetType === filter.targetType)
  }
  return list.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
}

export async function submitReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
  const payload = stripUndefined({
    ...review,
    createdAt: new Date().toISOString().split('T')[0],
  })
  const docRef = await addDoc(collection(firestore, 'reviews'), payload)
  return { ...payload, id: docRef.id } as Review
}
