import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppFrame } from '../components/AppFrame'
import { useAuth } from '../context/AuthContext'
import { getPassage, savePassage } from '../lib/passages'

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
    </svg>
  )
}

export function EditorPage() {
  const navigate = useNavigate()
  const { passageId } = useParams()
  const isEdit = Boolean(passageId)
  const { user } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!user || !passageId) {
        return
      }

      try {
        const passage = await getPassage(user, passageId)
        if (!cancelled && passage) {
          setTitle(passage.title)
          setBody(passage.body)
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Unable to load passage.')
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) {
      return
    }

    setSaving(true)
    setError('')
    try {
      const saved = await savePassage(user, { title, body, tags: [] }, passageId)
      navigate(`/passages/${saved.id}/practice`)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to save passage.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppFrame
      eyebrow={isEdit ? 'Edit passage' : 'New passage'}
      title={isEdit ? 'Refine your passage' : 'Add a new passage'}
      actions={
        <Link
          aria-label="Back to Recall Room"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)]"
          to="/home"
        >
          <BackIcon />
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-white/60 p-6">
          Loading passage…
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-white/65 p-6">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-2xl border border-[var(--line)] bg-white/85 px-4 py-3 outline-none focus:border-[var(--accent)]"
                placeholder="Romans 8:28"
              />
            </label>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-medium">Body text</span>
              <textarea
                required
                rows={10}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                className="w-full rounded-[1.5rem] border border-[var(--line)] bg-white/85 px-4 py-3 outline-none focus:border-[var(--accent)]"
                placeholder="And we know that all things work together for good..."
              />
            </label>

            <p className="mt-4 text-sm text-[var(--muted)]">
              Line breaks are preserved in practice mode. Tags are stored as an empty array in the MVP.
            </p>
          </div>

          {error ? (
            <div className="rounded-[1.25rem] border border-[rgba(127,47,29,0.2)] bg-[rgba(191,90,54,0.08)] px-4 py-3 text-sm text-[var(--accent-deep)]">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link className="rounded-full border border-[var(--line)] px-4 py-2.5 text-sm" to="/home">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-70"
            >
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create passage'}
            </button>
          </div>
        </form>
      )}
    </AppFrame>
  )
}
