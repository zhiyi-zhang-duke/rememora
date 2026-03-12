import type { Passage, PassageInput } from '../types'

function uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback for non-secure contexts (HTTP on mobile)
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15) >> (c === 'x' ? 0 : 1)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const SESSION_KEY = 'rememora.demo.session'

function passagesKey(userId: string) {
  return `rememora.demo.passages.${userId}`
}

function createSeedPassages() {
  const now = Date.now()

  return [
    {
      id: uuid(),
      title: 'Romans 8:28',
      body: 'And we know that all things work together for good to those who love God,\n' +
        'to those who are called according to His purpose.',
      tags: [],
      createdAt: now - 1000 * 60 * 60 * 24 * 2,
      updatedAt: now - 1000 * 60 * 45,
    },
    {
      id: uuid(),
      title: 'Gettysburg Address',
      body: 'Four score and seven years ago our fathers brought forth on this continent,\n' +
        'a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.',
      tags: [],
      createdAt: now - 1000 * 60 * 60 * 24 * 5,
      updatedAt: now - 1000 * 60 * 90,
    },
    {
      id: uuid(),
      title: 'C.S. Lewis',
      body: 'Integrity is doing the right thing,\n' +
        'even when no one is watching.',
      tags: [],
      createdAt: now - 1000 * 60 * 60 * 24,
      updatedAt: now - 1000 * 60 * 15,
    },
  ] satisfies Passage[]
}

export function readDemoSession() {
  const raw = window.localStorage.getItem(SESSION_KEY)
  return raw ? (JSON.parse(raw) as { id: string; email: string }) : null
}

export function writeDemoSession(session: { id: string; email: string } | null) {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY)
    return
  }

  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function listDemoPassages(userId: string) {
  const raw = window.localStorage.getItem(passagesKey(userId))
  const passages = raw ? (JSON.parse(raw) as Passage[]) : createSeedPassages()
  if (!raw) {
    window.localStorage.setItem(passagesKey(userId), JSON.stringify(passages))
  }
  return passages.sort((a, b) => b.updatedAt - a.updatedAt)
}

export function getDemoPassage(userId: string, passageId: string) {
  return listDemoPassages(userId).find((passage) => passage.id === passageId) ?? null
}

export function upsertDemoPassage(userId: string, input: PassageInput, passageId?: string) {
  const now = Date.now()
  const existing = passageId ? getDemoPassage(userId, passageId) : null
  const nextPassage: Passage = {
    id: existing?.id ?? uuid(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    title: input.title,
    body: input.body,
    tags: input.tags,
  }

  const passages = listDemoPassages(userId).filter((passage) => passage.id !== nextPassage.id)
  passages.unshift(nextPassage)
  window.localStorage.setItem(passagesKey(userId), JSON.stringify(passages))
  return nextPassage
}

export function deleteDemoPassage(userId: string, passageId: string) {
  const passages = listDemoPassages(userId).filter((passage) => passage.id !== passageId)
  window.localStorage.setItem(passagesKey(userId), JSON.stringify(passages))
}
