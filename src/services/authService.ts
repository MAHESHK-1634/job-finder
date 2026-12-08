import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { AuthUser, Employer, Student, UserRole } from '@/types'
import { DEFAULT_CENTER } from '@/lib/constants'
import { auth, firestore, stripUndefined } from '@/lib/firebase'

const STORAGE_KEY = 'nearjob_auth_user'

export interface LoginPayload {
  email: string
  password: string
  role?: UserRole
}

export interface StudentRegisterPayload {
  name: string
  email: string
  password: string
  phone: string
  college: string
  degree: string
  year: string
  area: string
  skills: string[]
}

export interface EmployerRegisterPayload {
  name: string
  email: string
  password: string
  phone: string
  businessType: string
  address: string
  area: string
  description: string
}

function saveCachedAuthUser(user: AuthUser | null) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // ignore storage quota errors
  }
}

async function resolveAuthUserFromFirestore(uid: string, fallbackEmail: string, hintedRole?: UserRole): Promise<AuthUser> {
  const userSnap = await getDoc(doc(firestore, 'users', uid))
  if (userSnap.exists()) {
    const data = userSnap.data() as AuthUser
    return { ...data, id: uid }
  }

  const studentSnap = await getDoc(doc(firestore, 'students', uid))
  if (studentSnap.exists()) {
    const s = studentSnap.data() as Student
    const authUser: AuthUser = {
      id: uid,
      name: s.name,
      email: s.email || fallbackEmail,
      role: 'student',
      avatar: s.avatar,
      area: s.area,
    }
    await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...authUser, savedJobIds: [] }), { merge: true })
    return authUser
  }

  const empSnap = await getDoc(doc(firestore, 'employers', uid))
  if (empSnap.exists()) {
    const e = empSnap.data() as Employer
    const authUser: AuthUser = {
      id: uid,
      name: e.name,
      email: e.email || fallbackEmail,
      role: 'employer',
      avatar: e.logo,
      area: e.area,
    }
    await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...authUser, savedJobIds: [] }), { merge: true })
    return authUser
  }

  const lower = fallbackEmail.toLowerCase()
  const inferredRole: UserRole = hintedRole ?? (lower.includes('admin') ? 'admin' : 'student')
  const defaultProfile: AuthUser = {
    id: uid,
    name:
      inferredRole === 'admin'
        ? 'Priya Menon'
        : fallbackEmail.split('@')[0] || 'NearJob Member',
    email: fallbackEmail,
    role: inferredRole,
    avatar:
      inferredRole === 'admin'
        ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    area: inferredRole === 'admin' ? 'Chennai HQ · Tamil Nadu' : 'Anna Nagar, Chennai',
  }
  await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...defaultProfile, savedJobIds: [] }), { merge: true })
  return defaultProfile
}

export async function loginWithEmail(payload: LoginPayload): Promise<AuthUser> {
  const email = payload.email.trim()
  try {
    const cred = await signInWithEmailAndPassword(auth, email, payload.password)
    const user = await resolveAuthUserFromFirestore(cred.user.uid, email, payload.role)
    saveCachedAuthUser(user)
    return user
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code
    // For 1-click demo portal buttons: create the Firebase Auth + Firestore user once if not provisioned yet
    if (payload.role && (code === 'auth/user-not-found' || code === 'auth/invalid-credential')) {
      if (payload.role === 'student') {
        return registerStudent({
          name: 'Aarav Sharma',
          email,
          password: payload.password,
          phone: '+91 98401 44110',
          college: 'Anna University, Guindy, Chennai',
          degree: 'B.Sc Computer Science',
          year: '2nd Year',
          area: 'Anna Nagar, Chennai',
          skills: ['Customer Service', 'Barista / Cafe', 'Python / Coding', 'English Communication'],
        })
      }
      if (payload.role === 'employer') {
        return registerEmployer({
          name: 'Third Wave Roastery & Brew',
          email,
          password: payload.password,
          phone: '+91 44 4201 3344',
          businessType: 'Cafe & Hospitality',
          address: '2nd Avenue, Anna Nagar, Chennai, Tamil Nadu',
          area: 'Anna Nagar, Chennai',
          description: 'Specialty Tamil Nadu coffee roastery welcoming friendly college students for evening shifts.',
        })
      }
      const cred = await createUserWithEmailAndPassword(auth, email, payload.password)
      const adminUser: AuthUser = {
        id: cred.user.uid,
        name: 'Priya Menon',
        email,
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        area: 'Chennai HQ · Tamil Nadu',
      }
      await setDoc(doc(firestore, 'users', cred.user.uid), stripUndefined({ ...adminUser, savedJobIds: [] }), {
        merge: true,
      })
      saveCachedAuthUser(adminUser)
      return adminUser
    }
    throw err
  }
}

export async function registerStudent(payload: StudentRegisterPayload): Promise<AuthUser> {
  const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password)
  const uid = cred.user.uid

  const newStudent: Student = {
    id: uid,
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    college: payload.college.trim(),
    degree: payload.degree.trim(),
    year: payload.year,
    area: payload.area.trim(),
    lat: DEFAULT_CENTER.lat,
    lng: DEFAULT_CENTER.lng,
    skills: payload.skills,
    bio: `${payload.year} ${payload.degree} student at ${payload.college}.`,
    rating: 5.0,
    completedJobs: 0,
    status: 'active',
    joinedAt: new Date().toISOString().split('T')[0],
    availability: {},
  }

  const user: AuthUser = {
    id: uid,
    name: newStudent.name,
    email: newStudent.email,
    role: 'student',
    avatar: newStudent.avatar,
    area: newStudent.area,
  }

  await Promise.all([
    setDoc(doc(firestore, 'students', uid), stripUndefined(newStudent), { merge: true }),
    setDoc(doc(firestore, 'users', uid), stripUndefined({ ...user, savedJobIds: [] }), { merge: true }),
  ])

  saveCachedAuthUser(user)
  return user
}

export async function registerEmployer(payload: EmployerRegisterPayload): Promise<AuthUser> {
  const cred = await createUserWithEmailAndPassword(auth, payload.email.trim(), payload.password)
  const uid = cred.user.uid

  const newEmployer: Employer = {
    id: uid,
    name: payload.name.trim(),
    businessType: payload.businessType,
    logo: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=200&q=80',
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    address: payload.address.trim(),
    area: payload.area.trim(),
    lat: DEFAULT_CENTER.lat,
    lng: DEFAULT_CENTER.lng,
    rating: 5.0,
    reviewCount: 0,
    verified: true,
    verificationStatus: 'verified',
    submittedDocs: [],
    description: payload.description.trim(),
    joinedAt: new Date().toISOString().split('T')[0],
    status: 'active',
    totalHires: 0,
  }

  const user: AuthUser = {
    id: uid,
    name: newEmployer.name,
    email: newEmployer.email,
    role: 'employer',
    avatar: newEmployer.logo,
    area: newEmployer.area,
  }

  await Promise.all([
    setDoc(doc(firestore, 'employers', uid), stripUndefined(newEmployer), { merge: true }),
    setDoc(doc(firestore, 'users', uid), stripUndefined({ ...user, savedJobIds: [] }), { merge: true }),
  ])

  saveCachedAuthUser(user)
  return user
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim())
}

export function getCurrentAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function subscribeToAuthChanges(onChange: (user: AuthUser | null) => void): () => void {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      saveCachedAuthUser(null)
      onChange(null)
      return
    }
    try {
      const resolved = await resolveAuthUserFromFirestore(fbUser.uid, fbUser.email ?? '')
      saveCachedAuthUser(resolved)
      onChange(resolved)
    } catch {
      onChange(getCurrentAuthUser())
    }
  })
}

export async function logoutUser(): Promise<void> {
  saveCachedAuthUser(null)
  await signOut(auth)
}
