import { Link } from 'react-router-dom'

export function EmptyState() {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-[var(--line)] bg-white/60 px-6 py-10 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
        Start here
      </p>
      <h2 className="mt-3 text-2xl font-semibold">No passages yet</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">
        Add your first verse, quote, or speech excerpt to begin practicing with progressive hints.
      </p>
      <Link
        to="/passages/new"
        className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white"
      >
        Add your first passage
      </Link>
    </div>
  )
}
