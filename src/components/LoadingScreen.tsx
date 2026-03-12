export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper-strong)] px-8 py-10 text-center shadow-[var(--shadow)]">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
          Rememora
        </p>
        <p className="mt-3 text-lg text-[var(--muted)]">Loading your memorization deck…</p>
      </div>
    </div>
  )
}
