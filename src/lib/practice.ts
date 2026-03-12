import type { Passage, PracticeStage } from '../types'

type Token =
  | { type: 'word'; raw: string; normalized: string; lettersOnly: string }
  | { type: 'space'; raw: string }
  | { type: 'newline'; raw: string }
  | { type: 'punct'; raw: string }

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'be',
  'but',
  'by',
  'for',
  'from',
  'in',
  'is',
  'it',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'was',
  'were',
  'with',
])

const TOKEN_PATTERN = /(\r?\n)|([A-Za-z0-9']+)|([ \t]+)|([^A-Za-z0-9'\s]+)/g

export function getStageOutput(passage: Passage, stage: PracticeStage) {
  if (stage === 0) {
    return ''
  }

  const tokens = tokenize(passage.body)
  if (stage === 1) {
    return renderLetterCounts(tokens)
  }

  if (stage === 2) {
    return renderFirstLetters(tokens)
  }

  if (stage === 3) {
    return renderKeywords(tokens)
  }

  return passage.body
}

export function getPreview(body: string, length = 50) {
  const collapsed = body.replace(/\s+/g, ' ').trim()
  if (collapsed.length <= length) {
    return collapsed
  }

  return `${collapsed.slice(0, Math.max(0, length - 1)).trimEnd()}…`
}

function tokenize(input: string) {
  const matches = input.matchAll(TOKEN_PATTERN)
  const tokens: Token[] = []

  for (const match of matches) {
    const [raw, newline, word, space, punct] = match
    if (newline) {
      tokens.push({ type: 'newline', raw })
      continue
    }

    if (word) {
      tokens.push({
        type: 'word',
        raw,
        normalized: word.toLowerCase(),
        lettersOnly: word.replace(/[^A-Za-z0-9]/g, ''),
      })
      continue
    }

    if (space) {
      tokens.push({ type: 'space', raw })
      continue
    }

    if (punct) {
      tokens.push({ type: 'punct', raw })
    }
  }

  return tokens
}

function renderLetterCounts(tokens: Token[]) {
  return tokens
    .map((token) =>
      token.type === 'word' ? '_'.repeat(Math.max(1, token.lettersOnly.length)) : token.raw,
    )
    .join('')
}

function renderFirstLetters(tokens: Token[]) {
  return tokens
    .map((token) => {
      if (token.type !== 'word') {
        return token.raw
      }

      const length = Math.max(1, token.lettersOnly.length)
      const firstLetter = token.raw.slice(0, 1)
      return `${firstLetter}${'_'.repeat(Math.max(0, length - 1))}`
    })
    .join('')
}

function renderKeywords(tokens: Token[]) {
  const contentTokens = tokens
    .map((token, index) => ({ token, index }))
    .filter(({ token }) => {
      return (
        token.type === 'word' &&
        token.lettersOnly.length > 0 &&
        !STOP_WORDS.has(token.normalized)
      )
    })

  const revealCount = Math.min(
    contentTokens.length,
    Math.max(1, Math.round(contentTokens.length * 0.25)),
  )
  const revealIndexes = new Set<number>()

  if (contentTokens.length > 0) {
    for (let cursor = 0; cursor < revealCount; cursor += 1) {
      const contentIndex = Math.floor((cursor * contentTokens.length) / revealCount)
      revealIndexes.add(contentTokens[contentIndex].index)
    }
  }

  return tokens
    .map((token, index) => {
      if (token.type !== 'word') {
        return token.raw
      }

      return revealIndexes.has(index) ? token.raw : '___'
    })
    .join('')
}
