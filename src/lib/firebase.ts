import { initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore'

type FirebaseUnavailable = {
  configured: false
  app: null
  auth: null
  db: null
}

type FirebaseAvailable = {
  configured: true
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const isConfigured = Object.values(firebaseConfig).every(Boolean)

let app: FirebaseApp | null = null
let auth: Auth | null = null
let db: Firestore | null = null
let emulatorsConnected = false

export function getFirebaseServices(): FirebaseUnavailable | FirebaseAvailable {
  if (!isConfigured) {
    return { configured: false, app: null, auth: null, db: null }
  }

  if (!app) {
    app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    db = getFirestore(app)

    const useEmulators =
      import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true'
    if (useEmulators && auth && db && !emulatorsConnected) {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', {
        disableWarnings: true,
      })
      connectFirestoreEmulator(db, '127.0.0.1', 8080)
      emulatorsConnected = true
    }
  }

  return { configured: true, app: app!, auth: auth!, db: db! }
}

export function hasFirebaseConfig() {
  return isConfigured
}

export function getRequiredFirebaseServices(): FirebaseAvailable {
  const services = getFirebaseServices()
  if (!services.configured) {
    throw new Error('Firebase is not configured.')
  }

  return services
}
