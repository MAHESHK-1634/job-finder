import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore'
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

function isAuthDisabledError(err: unknown): boolean {
  const code = (err as { code?: string })?.code ?? ''
  return code === 'auth/configuration-not-found' || code === 'auth/operation-not-allowed'
}

/**
 * Ensures the 3 default portal accounts exist in Firestore collections
 * (admins, students, employers, users) without creating duplicate documents.
 */
export async function ensureDefaultBackendAccounts(): Promise<void> {
  const today = new Date().toISOString().split('T')[0]

  const adminDoc = {
    id: 'admin-default',
    name: 'Priya Menon',
    email: 'admin@gmail.com',
    password: 'admin@123',
    role: 'admin' as const,
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    area: 'Chennai HQ · Tamil Nadu',
    savedJobIds: [],
    createdAt: today,
  }

  const studentDoc: Student & { password: string } = {
    id: 'student-default',
    name: 'Aarav Sharma',
    email: 'student@gmail.com',
    password: 'student@123',
    phone: '+91 98401 44110',
    avatar:
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80',
    college: 'Anna University, Guindy, Chennai',
    degree: 'B.Sc Computer Science',
    year: '2nd Year',
    area: 'Anna Nagar, Chennai',
    lat: DEFAULT_CENTER.lat,
    lng: DEFAULT_CENTER.lng,
    skills: ['Customer Service', 'Barista / Cafe', 'Python / Coding', 'English Communication'],
    bio: 'Computer Science undergraduate in Chennai seeking flexible evening & weekend shifts.',
    resumeName: 'Aarav_Sharma_Resume_2026.pdf',
    rating: 4.9,
    completedJobs: 4,
    status: 'active',
    joinedAt: today,
    availability: {},
  }

  const employerDoc: Employer & { password: string; district: string } = {
    id: 'employer-default',
    name: 'Third Wave Roastery & Brew',
    businessType: 'Cafe & Hospitality',
    logo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80',
    email: 'employe@gmail.com',
    password: 'employe@123',
    phone: '+91 44 4201 3344',
    address: '2nd Avenue, Anna Nagar, Chennai, Tamil Nadu',
    area: 'Anna Nagar, Chennai',
    district: 'Chennai',
    lat: DEFAULT_CENTER.lat,
    lng: DEFAULT_CENTER.lng,
    rating: 4.8,
    reviewCount: 0,
    verified: true,
    verificationStatus: 'verified',
    submittedDocs: [],
    description:
      'Specialty coffee roastery in Anna Nagar, Chennai hiring local Tamil Nadu college students for evening & weekend shifts.',
    joinedAt: today,
    status: 'active',
    totalHires: 0,
  }

  await Promise.all([
    setDoc(doc(firestore, 'admins', 'admin-default'), stripUndefined(adminDoc), { merge: true }),
    setDoc(doc(firestore, 'users', 'admin-default'), stripUndefined(adminDoc), { merge: true }),
    setDoc(doc(firestore, 'students', 'student-default'), stripUndefined(studentDoc), { merge: true }),
    setDoc(
      doc(firestore, 'users', 'student-default'),
      stripUndefined({
        id: studentDoc.id,
        name: studentDoc.name,
        email: studentDoc.email,
        password: studentDoc.password,
        role: 'student',
        avatar: studentDoc.avatar,
        area: studentDoc.area,
        savedJobIds: [],
      }),
      { merge: true }
    ),
    setDoc(doc(firestore, 'employers', 'employer-default'), stripUndefined(employerDoc), {
      merge: true,
    }),
    setDoc(
      doc(firestore, 'users', 'employer-default'),
      stripUndefined({
        id: employerDoc.id,
        name: employerDoc.name,
        email: employerDoc.email,
        password: employerDoc.password,
        role: 'employer',
        avatar: employerDoc.logo,
        area: employerDoc.area,
        savedJobIds: [],
      }),
      { merge: true }
    ),
  ])
}

async function resolveAuthUserFromFirestore(
  uid: string,
  fallbackEmail: string,
  hintedRole?: UserRole
): Promise<AuthUser> {
  const userSnap = await getDoc(doc(firestore, 'users', uid))
  if (userSnap.exists()) {
    const data = userSnap.data() as AuthUser
    return { ...data, id: uid }
  }

  const adminSnap = await getDoc(doc(firestore, 'admins', uid))
  if (adminSnap.exists()) {
    const a = adminSnap.data() as AuthUser
    const adminUser: AuthUser = { ...a, id: uid, role: 'admin' }
    await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...adminUser, savedJobIds: [] }), {
      merge: true,
    })
    return adminUser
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
    await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...authUser, savedJobIds: [] }), {
      merge: true,
    })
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
    await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...authUser, savedJobIds: [] }), {
      merge: true,
    })
    return authUser
  }

  const lower = fallbackEmail.toLowerCase()
  const inferredRole: UserRole =
    hintedRole ??
    (lower.includes('admin')
      ? 'admin'
      : lower.includes('employ')
        ? 'employer'
        : 'student')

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
  await setDoc(doc(firestore, 'users', uid), stripUndefined({ ...defaultProfile, savedJobIds: [] }), {
    merge: true,
  })
  return defaultProfile
}

async function loginFromFirestoreCollection(
  email: string,
  password: string,
  roleHint?: UserRole
): Promise<AuthUser | null> {
  try {
    await ensureDefaultBackendAccounts()
  } catch {
    // proceed to query existing docs
  }

  const lower = email.toLowerCase()
  const colNames =
    roleHint === 'admin'
      ? ['admins', 'users']
      : roleHint === 'employer'
        ? ['employers', 'users']
        : ['users', 'admins', 'students', 'employers']

  for (const colName of colNames) {
    const snap = await getDocs(
      query(collection(firestore, colName), where('email', '==', lower))
    )
    for (const d of snap.docs) {
      const data = d.data() as Record<string, unknown>
      if (String(data.password ?? '') === password) {
        const inferredRole: UserRole =
          (data.role as UserRole) ??
          (colName === 'admins' ? 'admin' : colName === 'employers' ? 'employer' : 'student')
        const resolved: AuthUser = {
          id: d.id,
          name: String(data.name ?? 'NearJob Member'),
          email: String(data.email ?? lower),
          role: inferredRole,
          avatar: String(data.avatar ?? data.logo ?? ''),
          area: String(data.area ?? 'Chennai, Tamil Nadu'),
        }
        return resolved
      }
    }
  }
  return null
}

export async function loginWithEmail(payload: LoginPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase()

  try {
    const cred = await signInWithEmailAndPassword(auth, email, payload.password)
    const user = await resolveAuthUserFromFirestore(cred.user.uid, email, payload.role)
    saveCachedAuthUser(user)
    return user
  } catch (err: unknown) {
    if (isAuthDisabledError(err)) {
      const fsUser = await loginFromFirestoreCollection(email, payload.password, payload.role)
      if (fsUser) {
        saveCachedAuthUser(fsUser)
        return fsUser
      }
      throw new Error('Invalid email or password.')
    }

    const code = (err as { code?: string })?.code
    // Provision the requested account in Firebase Auth & Firestore collections if not created yet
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
          description:
            'Specialty Tamil Nadu coffee roastery welcoming friendly college students for evening shifts.',
        })
      }
      const cred = await createUserWithEmailAndPassword(auth, email, payload.password)
      const adminUser = {
        id: cred.user.uid,
        name: 'Priya Menon',
        email,
        password: payload.password,
        role: 'admin' as const,
        avatar:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        area: 'Chennai HQ · Tamil Nadu',
        savedJobIds: [],
      }
      await Promise.all([
        setDoc(doc(firestore, 'users', cred.user.uid), stripUndefined(adminUser), { merge: true }),
        setDoc(doc(firestore, 'admins', cred.user.uid), stripUndefined(adminUser), { merge: true }),
      ])
      saveCachedAuthUser(adminUser)
      return adminUser
    }

    // Fallback check against Firestore collections if user was added directly into Firestore
    const fsUser = await loginFromFirestoreCollection(email, payload.password, payload.role).catch(
      () => null
    )
    if (fsUser) {
      saveCachedAuthUser(fsUser)
      return fsUser
    }
    throw err
  }
}

export async function registerStudent(payload: StudentRegisterPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase()
  let uid = ''
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, payload.password)
    uid = cred.user.uid
  } catch (err) {
    if (!isAuthDisabledError(err)) throw err
    uid = `stu-${Date.now()}`
  }

  const newStudent: Student & { password: string } = {
    id: uid,
    name: payload.name.trim(),
    email,
    password: payload.password,
    phone: payload.phone.trim(),
    avatar:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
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
    setDoc(
      doc(firestore, 'users', uid),
      stripUndefined({ ...user, password: payload.password, savedJobIds: [] }),
      { merge: true }
    ),
  ])

  saveCachedAuthUser(user)
  return user
}

export async function registerEmployer(payload: EmployerRegisterPayload): Promise<AuthUser> {
  const email = payload.email.trim().toLowerCase()
  let uid = ''
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, payload.password)
    uid = cred.user.uid
  } catch (err) {
    if (!isAuthDisabledError(err)) throw err
    uid = `emp-${Date.now()}`
  }

  const newEmployer: Employer & { password: string } = {
    id: uid,
    name: payload.name.trim(),
    businessType: payload.businessType,
    logo: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=200&q=80',
    email,
    password: payload.password,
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
    setDoc(
      doc(firestore, 'users', uid),
      stripUndefined({ ...user, password: payload.password, savedJobIds: [] }),
      { merge: true }
    ),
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
  // Attempt best-effort provisioning of default backend login collections
  void ensureDefaultBackendAccounts().catch(() => {})

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      // Preserve Firestore-collection session if user logged in via Firestore collection directly
      const cached = getCurrentAuthUser()
      if (cached) {
        onChange(cached)
        return
      }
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
  try {
    await signOut(auth)
  } catch {
    // ignore signOut errors if Firebase Auth is not configured
  }
}
