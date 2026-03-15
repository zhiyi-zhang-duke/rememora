import { useEffect, useState, type PropsWithChildren } from 'react'
import * as authApi from '../lib/auth'
import { AuthContext } from './AuthContext'
import type { AppUser } from '../types'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [ready, setReady] = useState(false)
  const authMode = authApi.getAuthMode()

  useEffect(() => {
    let active = true
    let unsubscribe: () => void = () => {}

    async function initializeAuth() {
      try {
        const redirectUser = await authApi.completeRedirectAuth()
        if (active && redirectUser) {
          setUser(redirectUser)
        }
      } finally {
        unsubscribe = authApi.subscribeToAuth((nextUser) => {
          if (!active) {
            return
          }

          setUser(nextUser)
          setReady(true)
        })
      }
    }

    void initializeAuth()

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        authMode,
        ready,
        login: async (email, password) => {
          const nextUser = await authApi.login(email, password)
          setUser(nextUser)
        },
        signup: async (email, password) => {
          const nextUser = await authApi.signup(email, password)
          setUser(nextUser)
        },
        loginWithGoogle: async () => {
          const nextUser = await authApi.loginWithGoogle()
          if (nextUser) {
            setUser(nextUser)
          }
        },
        logout: async () => {
          await authApi.logout()
          setUser(null)
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
