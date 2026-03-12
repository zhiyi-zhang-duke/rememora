import { useEffect, useState, type PropsWithChildren } from 'react'
import * as authApi from '../lib/auth'
import { AuthContext } from './AuthContext'
import type { AppUser } from '../types'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [ready, setReady] = useState(false)
  const authMode = authApi.getAuthMode()

  useEffect(() => {
    const unsubscribe = authApi.subscribeToAuth((nextUser) => {
      setUser(nextUser)
      setReady(true)
    })

    return unsubscribe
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
          setUser(nextUser)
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
