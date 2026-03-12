type DeleteModalProps = {
  open: boolean
  title: string
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteModal({
  open,
  title,
  busy = false,
  onCancel,
  onConfirm,
}: DeleteModalProps) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[rgba(34,24,20,0.42)] px-4">
      <div className="w-full max-w-md rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper-strong)] p-6 shadow-[var(--shadow)]">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
          Delete passage
        </p>
        <h2 className="mt-3 text-2xl font-semibold">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          This removes the passage from your library. There is no undo in the MVP flow.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-full bg-[var(--accent-deep)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
