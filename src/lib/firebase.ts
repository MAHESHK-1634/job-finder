import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'
import { getFirestore, type DocumentData } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyCJXwnMezjnFYS_U3hMHbZWaxSRnBNL44A',
  authDomain: 'job-finders-38d58.firebaseapp.com',
  projectId: 'job-finders-38d58',
  storageBucket: 'job-finders-38d58.firebasestorage.app',
  messagingSenderId: '231437361474',
  appId: '1:231437361474:web:9ef0a91e75fd478fd428db',
  measurementId: 'G-FJJBWK3PDE',
}

export const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const firestore = getFirestore(firebaseApp)

export const analyticsPromise =
  typeof window !== 'undefined'
    ? isSupported()
        .then((supported) => (supported ? getAnalytics(firebaseApp) : null))
        .catch(() => null)
    : Promise.resolve(null)

/**
 * Strips undefined keys recursively so Firestore setDoc/addDoc calls never fail.
 */
export function stripUndefined<T extends object>(obj: T): DocumentData {
  const clean: DocumentData = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue
    if (Array.isArray(value)) {
      clean[key] = value.map((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
          ? stripUndefined(item as Record<string, unknown>)
          : item
      )
    } else if (value && typeof value === 'object') {
      clean[key] = stripUndefined(value as Record<string, unknown>)
    } else {
      clean[key] = value
    }
  }
  return clean
}

/**
 * Ensures query snapshots never yield duplicate documents with the same id.
 */
export function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const map = new Map<string, T>()
  for (const item of items) {
    if (!map.has(item.id)) {
      map.set(item.id, item)
    }
  }
  return Array.from(map.values())
}
