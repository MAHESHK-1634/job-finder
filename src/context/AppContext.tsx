import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { AuthUser, UserRole } from '@/types'
import {
  getCurrentAuthUser,
  loginWithEmail,
  logoutUser,
  subscribeToAuthChanges,
} from '@/services/authService'
import {
  getSavedJobIdsForUser,
  toggleSavedJob as toggleSavedJobService,
} from '@/services/jobService'

interface AppContextValue {
  user: AuthUser | null
  darkMode: boolean
  toggleDarkMode: () => void
  savedJobIds: string[]
  toggleSaveJob: (jobId: string) => Promise<void>
  setAuthUser: (user: AuthUser | null) => void
  logout: () => void
  quickDemoLogin: (role: UserRole) => Promise<AuthUser>
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentAuthUser())
  const [savedJobIds, setSavedJobIds] = useState<string[]>([])
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nearjob_dark') === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((authUser) => {
      setUser(authUser)
      if (authUser?.id) {
        getSavedJobIdsForUser(authUser.id)
          .then(setSavedJobIds)
          .catch(() => setSavedJobIds([]))
      } else {
        setSavedJobIds([])
      }
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (user?.id) {
      getSavedJobIdsForUser(user.id)
        .then(setSavedJobIds)
        .catch(() => setSavedJobIds([]))
    } else {
      setSavedJobIds([])
    }
  }, [user?.id])

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('nearjob_dark', String(darkMode))
    } catch {
      // ignore storage errors
    }
  }, [darkMode])

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), [])

  const toggleSaveJob = useCallback(
    async (jobId: string) => {
      if (!user?.id) {
        toast.info('Please sign in to save shifts to your shortlist.')
        return
      }
      const wasSaved = savedJobIds.includes(jobId)
      const next = await toggleSavedJobService(jobId, user.id)
      setSavedJobIds(next)
      toast.success(wasSaved ? 'Removed from saved jobs' : 'Job saved to your shortlist')
    },
    [savedJobIds, user?.id]
  )

  const logout = useCallback(() => {
    void logoutUser()
    setUser(null)
    setSavedJobIds([])
    toast.info('Signed out of NearJob')
  }, [])

  const quickDemoLogin = useCallback(async (role: UserRole) => {
    const creds: Record<UserRole, { email: string; password: string }> = {
      student: { email: 'student@gmail.com', password: 'student@123' },
      employer: { email: 'employe@gmail.com', password: 'employe@123' },
      admin: { email: 'admin@gmail.com', password: 'admin@123' },
    }
    const { email, password } = creds[role]
    const logged = await loginWithEmail({
      email,
      password,
      role,
    })
    setUser(logged)
    return logged
  }, [])

  return (
    <AppContext.Provider
      value={{
        user,
        darkMode,
        toggleDarkMode,
        savedJobIds,
        toggleSaveJob,
        setAuthUser: setUser,
        logout,
        quickDemoLogin,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
