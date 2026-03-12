export type AppUser = {
  id: string
  email: string
  provider: 'firebase' | 'demo'
}

export type Passage = {
  id: string
  title: string
  body: string
  tags: string[]
  createdAt: number
  updatedAt: number
}

export type PassageInput = Pick<Passage, 'title' | 'body' | 'tags'>

export type PracticeStage = 0 | 1 | 2 | 3 | 4

export type AuthMode = 'firebase' | 'demo'
