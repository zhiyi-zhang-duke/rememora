import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore'
import type { AppUser, Passage, PassageInput } from '../types'
import { hasFirebaseConfig } from './firebase'
import {
  deleteDemoPassage,
  getDemoPassage,
  listDemoPassages,
  upsertDemoPassage,
} from './storage'
import { getRequiredFirebaseServices } from './firebase'

function userPassagesCollection(userId: string) {
  const { db } = getRequiredFirebaseServices()
  return collection(db, 'users', userId, 'passages')
}

function normalizeInput(input: PassageInput): PassageInput {
  return {
    title: input.title.trim(),
    body: input.body.replace(/\r\n/g, '\n').trim(),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
  }
}

export async function listPassages(user: AppUser) {
  if (!hasFirebaseConfig() || user.provider === 'demo') {
    return listDemoPassages(user.id)
  }

  const snapshot = await getDocs(query(userPassagesCollection(user.id), orderBy('updatedAt', 'desc')))
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...(item.data() as Omit<Passage, 'id'>),
  }))
}

export async function getPassage(user: AppUser, passageId: string) {
  if (!hasFirebaseConfig() || user.provider === 'demo') {
    return getDemoPassage(user.id, passageId)
  }

  const snapshot = await getDoc(doc(userPassagesCollection(user.id), passageId))
  return snapshot.exists()
    ? ({ id: snapshot.id, ...(snapshot.data() as Omit<Passage, 'id'>) })
    : null
}

export async function savePassage(user: AppUser, input: PassageInput, passageId?: string) {
  const nextInput = normalizeInput(input)

  if (!hasFirebaseConfig() || user.provider === 'demo') {
    return upsertDemoPassage(user.id, nextInput, passageId)
  }

  const now = Date.now()
  if (passageId) {
    const reference = doc(userPassagesCollection(user.id), passageId)
    const existing = await getDoc(reference)
    const createdAt = existing.exists() ? (existing.data().createdAt as number) : now
    await setDoc(reference, { ...nextInput, createdAt, updatedAt: now }, { merge: true })
    return { id: passageId, ...nextInput, createdAt, updatedAt: now }
  }

  const createdAt = now
  const reference = await addDoc(userPassagesCollection(user.id), {
    ...nextInput,
    createdAt,
    updatedAt: now,
  })
  return { id: reference.id, ...nextInput, createdAt, updatedAt: now }
}

export async function removePassage(user: AppUser, passageId: string) {
  if (!hasFirebaseConfig() || user.provider === 'demo') {
    deleteDemoPassage(user.id, passageId)
    return
  }

  await deleteDoc(doc(userPassagesCollection(user.id), passageId))
}
