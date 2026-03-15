import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth'
import type { AppUser, AuthMode } from '../types'
import { getRequiredFirebaseServices, hasFirebaseConfig } from './firebase'
import { readDemoSession, writeDemoSession } from './storage'

function asDemoUser(email: string): AppUser {
  return {
    id: email.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    provider: 'demo',
  }
}

export function getAuthMode(): AuthMode {
  return hasFirebaseConfig() ? 'firebase' : 'demo'
}

export function subscribeToAuth(callback: (user: AppUser | null) => void) {
  if (!hasFirebaseConfig()) {
    const session = readDemoSession()
    callback(session ? asDemoUser(session.email) : null)
    return () => undefined
  }

  const { auth } = getRequiredFirebaseServices()
  return onAuthStateChanged(auth, (firebaseUser) => {
    if (!firebaseUser?.email) {
      callback(null)
      return
    }

    callback({
      id: firebaseUser.uid,
      email: firebaseUser.email,
      provider: 'firebase',
    })
  })
}

export async function completeRedirectAuth() {
  if (!hasFirebaseConfig()) {
    return null
  }

  const { auth } = getRequiredFirebaseServices()
  const result = await getRedirectResult(auth)
  if (!result?.user?.email) {
    return null
  }

  return {
    id: result.user.uid,
    email: result.user.email,
    provider: 'firebase' as const,
  }
}

export async function login(email: string, password: string) {
  if (!hasFirebaseConfig()) {
    const user = asDemoUser(email)
    writeDemoSession({ id: user.id, email: user.email })
    return user
  }

  const { auth } = getRequiredFirebaseServices()
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return {
    id: credential.user.uid,
    email: credential.user.email ?? email,
    provider: 'firebase' as const,
  }
}

export async function signup(email: string, password: string) {
  if (!hasFirebaseConfig()) {
    const user = asDemoUser(email)
    writeDemoSession({ id: user.id, email: user.email })
    return user
  }

  const { auth } = getRequiredFirebaseServices()
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  return {
    id: credential.user.uid,
    email: credential.user.email ?? email,
    provider: 'firebase' as const,
  }
}

export async function loginWithGoogle() {
  if (!hasFirebaseConfig()) {
    const user = asDemoUser('demo-google@rememora.local')
    writeDemoSession({ id: user.id, email: user.email })
    return user
  }

  const { auth } = getRequiredFirebaseServices()
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })

  if (shouldUseRedirectForGoogleAuth()) {
    await signInWithRedirect(auth, provider)
    return null
  }

  const credential = await signInWithPopup(auth, provider)

  if (!credential.user.email) {
    throw new Error('Google sign-in did not return an email address.')
  }

  return {
    id: credential.user.uid,
    email: credential.user.email,
    provider: 'firebase' as const,
  }
}

function shouldUseRedirectForGoogleAuth() {
  if (typeof window === 'undefined') {
    return false
  }

  const displayModeStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ?? false
  const iosStandalone =
    'standalone' in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  const isMobileUserAgent = /Android|iPhone|iPad|iPod/i.test(window.navigator.userAgent)

  return displayModeStandalone || iosStandalone || isMobileUserAgent
}

export async function logout() {
  if (!hasFirebaseConfig()) {
    writeDemoSession(null)
    return
  }

  const { auth } = getRequiredFirebaseServices()
  await signOut(auth)
}
