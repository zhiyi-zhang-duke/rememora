import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AppFrame } from '../components/AppFrame'
import { CardMenu } from '../components/CardMenu'
import { DeleteModal } from '../components/DeleteModal'
import { EmptyState } from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { listPassages, removePassage } from '../lib/passages'
import { getPreview } from '../lib/practice'
import type { Passage } from '../types'

function AddIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17l5-5-5-5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H9" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"
      />
    </svg>
  )
}

function CardGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-8 w-8 fill-none stroke-[var(--accent)] stroke-[1.8]"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 5.5h10a2 2 0 0 1 2 2v9" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 18.5h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 10h7M8.5 13h4.5" />
    </svg>
  )
}

export function HomePage() {
  const navigate = useNavigate()
  const { user, logout, authMode } = useAuth()
  const [passages, setPassages] = useState<Passage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [busyDelete, setBusyDelete] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!user) {
        return
      }

      try {
        const nextPassages = await listPassages(user)
        if (!cancelled) {
          setPassages(nextPassages)
          setError('')
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Unable to load passages.')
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
  }, [user])

  const passagePendingDelete = passages.find((passage) => passage.id === deletingId) ?? null

  return (
    <AppFrame
      eyebrow="Library"
      title="Recall Room"
      actions={
        <div className="flex items-center gap-3">
          <Link
            to="/passages/new"
            aria-label="Add passage"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-white"
          >
            <AddIcon />
          </Link>
          <button
            type="button"
            aria-label="Log out"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)]"
            onClick={() => void logout()}
          >
            <LogoutIcon />
          </button>
        </div>
      }
    >
      <section className="mb-6 rounded-[1.5rem] border border-[var(--line)] bg-white/70 px-4 py-4 text-sm text-[var(--muted)]">
        <p>
          Signed in as <span className="font-semibold text-[var(--ink)]">{user?.email}</span>.
          {authMode === 'demo' ? ' Running in local demo mode.' : ' Running against Firebase.'}
        </p>
      </section>

      {error ? (
        <section className="mb-6 rounded-[1.5rem] border border-[rgba(127,47,29,0.2)] bg-[rgba(191,90,54,0.08)] px-4 py-4 text-sm text-[var(--accent-deep)]">
          {error}
        </section>
      ) : null}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-[1.75rem] border border-[var(--line)] bg-white/60"
            />
          ))}
        </div>
      ) : passages.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {passages.map((passage, index) => (
            <motion.article
              key={passage.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.28 }}
              className="group cursor-pointer rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper-strong)] p-5 shadow-[0_12px_30px_rgba(80,44,19,0.08)] transition hover:-translate-y-1"
              onClick={() => navigate(`/passages/${passage.id}/practice`)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl border border-[var(--line)] bg-white/80 p-2">
                    <CardGlyph />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold leading-tight">{passage.title}</h2>
                  </div>
                </div>
                <CardMenu
                  onEdit={() => navigate(`/passages/${passage.id}/edit`)}
                  onDelete={() => setDeletingId(passage.id)}
                />
              </div>
              <p className="mt-4 whitespace-pre-wrap font-mono text-sm leading-6 text-[var(--muted)]">
                {getPreview(passage.body)}
              </p>
              <div className="mt-6 flex items-center justify-between text-sm text-[var(--muted)]">
                <span>{new Date(passage.updatedAt).toLocaleDateString()}</span>
                <span className="rounded-full border border-[var(--line)] px-3 py-1">
                  Practice
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <DeleteModal
        open={Boolean(passagePendingDelete)}
        title={passagePendingDelete?.title ?? 'Delete passage'}
        busy={busyDelete}
        onCancel={() => setDeletingId(null)}
        onConfirm={async () => {
          if (!user || !deletingId) {
            return
          }

          setBusyDelete(true)
          try {
            await removePassage(user, deletingId)
            setPassages((current) => current.filter((passage) => passage.id !== deletingId))
            setDeletingId(null)
          } finally {
            setBusyDelete(false)
          }
        }}
      />
    </AppFrame>
  )
}
