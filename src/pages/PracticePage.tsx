import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { AppFrame } from '../components/AppFrame'
import { PracticeDots } from '../components/PracticeDots'
import { useAuth } from '../context/AuthContext'
import { getPassage, listPassages } from '../lib/passages'
import { getStageOutput } from '../lib/practice'
import type { Passage, PracticeStage } from '../types'

const MAX_HINT_STAGE: PracticeStage = 3

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 20h4l10-10a2.12 2.12 0 0 0-3-3L5 17v3z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6.5l4 4" />
    </svg>
  )
}

export function PracticePage() {
  const navigate = useNavigate()
  const { passageId } = useParams()
  const { user } = useAuth()
  const [passage, setPassage] = useState<Passage | null>(null)
  const [allIds, setAllIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stage, setStage] = useState<PracticeStage>(0)
  const [nudge, setNudge] = useState(0)
  const [nudgeY, setNudgeY] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!user || !passageId) {
        return
      }

      try {
        const [nextPassage, passages] = await Promise.all([
          getPassage(user, passageId),
          listPassages(user),
        ])
        if (!cancelled) {
          if (!nextPassage) {
            setError('Passage not found.')
          } else {
            setPassage(nextPassage)
            setStage(0)
          }
          setAllIds(passages.map((p) => p.id))
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Unable to load practice view.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [passageId, user])

  const currentIndex = allIds.indexOf(passageId ?? '')
  const prevId = currentIndex > 0 ? allIds[currentIndex - 1] : null
  const nextId = currentIndex !== -1 && currentIndex < allIds.length - 1 ? allIds[currentIndex + 1] : null

  function navigatePassage(direction: 'up' | 'down') {
    // swipe up → next passage (forward in list), swipe down → previous
    const targetId = direction === 'up' ? nextId : prevId
    if (targetId) {
      navigate(`/passages/${targetId}/practice`)
    } else {
      setNudgeY(direction === 'up' ? -1 : 1)
      window.setTimeout(() => setNudgeY(0), 180)
    }
  }

  function moveStage(direction: 'left' | 'right') {
    setStage((current) => {
      if (current === 4) {
        return direction === 'left' ? MAX_HINT_STAGE : 0
      }

      const delta = direction === 'left' ? -1 : 1
      const next = Math.max(0, Math.min(MAX_HINT_STAGE, current + delta)) as PracticeStage

      if (next === current) {
        setNudge(direction === 'left' ? 1 : -1)
        window.setTimeout(() => setNudge(0), 180)
      }

      return next
    })
  }

  const body = passage ? getStageOutput(passage, stage) : ''

  return (
    <AppFrame
      eyebrow="Practice"
      title={passage?.title ?? 'Practice'}
      actions={
        <div className="flex items-center gap-3">
          {passageId ? (
            <Link
              aria-label="Edit passage"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)]"
              to={`/passages/${passageId}/edit`}
            >
              <EditIcon />
            </Link>
          ) : null}
          <button
            type="button"
            aria-label="Go back"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)]"
            onClick={() => navigate('/home')}
          >
            <BackIcon />
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-white/60 p-6">
          Loading practice view…
        </div>
      ) : error || !passage ? (
        <div className="rounded-[1.75rem] border border-[rgba(127,47,29,0.2)] bg-[rgba(191,90,54,0.08)] p-6 text-[var(--accent-deep)]">
          {error || 'Passage not found.'}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-[2rem] border border-[var(--line)] bg-[linear-gradient(180deg,rgba(255,252,247,0.92),rgba(247,236,223,0.88))] p-5 shadow-[var(--shadow)] sm:p-8">
            <div className="mb-4 flex justify-end">
              <div className="rounded-full border border-[var(--line)] bg-white/80 px-4 py-2 text-sm text-[var(--muted)]">
                ← harder · easier → · ↑↓ next passage
              </div>
            </div>
            <motion.div
              drag
              dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
              dragElastic={0.16}
              onDragEnd={(_, info) => {
                const ax = Math.abs(info.offset.x)
                const ay = Math.abs(info.offset.y)

                if (ay > ax) {
                  if (info.offset.y <= -70) navigatePassage('up')
                  else if (info.offset.y >= 70) navigatePassage('down')
                } else {
                  if (info.offset.x <= -70) moveStage('left')
                  else if (info.offset.x >= 70) moveStage('right')
                }
              }}
              animate={{ x: nudge * 12, y: nudgeY * 12 }}
              transition={{ type: 'spring', stiffness: 350, damping: 18 }}
              className="mt-8 min-h-80 rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper-strong)] p-6 sm:p-8"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={stage}
                  initial={{ opacity: 0, x: 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -22 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="text-xl font-semibold">{passage.title}</h3>
                  <div className="mt-6 min-h-48 whitespace-pre-wrap font-mono text-lg leading-9 tracking-[0.04em] text-[var(--muted)] sm:text-xl">
                    {body || (
                      <span className="text-[rgba(34,24,20,0.35)]">
                        Hold the title in mind before revealing any hint.
                      </span>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </section>

          <PracticeDots stage={stage} />

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="rounded-full border border-[var(--line)] px-4 py-2.5 text-sm"
              onClick={() => moveStage('left')}
            >
              Harder
            </button>
            <button
              type="button"
              className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
              onClick={() => moveStage('right')}
            >
              Easier
            </button>
            <button
              type="button"
              className="rounded-full border border-[var(--accent)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--accent-deep)]"
              onClick={() => setStage(4)}
            >
              Answer
            </button>
          </div>
        </div>
      )}
    </AppFrame>
  )
}
