import type { PropsWithChildren, ReactNode } from 'react'

type AppFrameProps = PropsWithChildren<{
  title?: string
  eyebrow?: string
  actions?: ReactNode
}>

export function AppFrame({ title, eyebrow, actions, children }: AppFrameProps) {
  return (
    <div className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] shadow-[var(--shadow)] backdrop-blur">
        {(title || actions) && (
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-5 sm:px-8">
            <div>
              {eyebrow ? (
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)]">
                  {eyebrow}
                </p>
              ) : null}
              {title ? (
                <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {title}
                </h1>
              ) : null}
            </div>
            {actions}
          </header>
        )}
        <main className="flex-1 px-5 py-5 sm:px-8 sm:py-7">{children}</main>
      </div>
    </div>
  )
}
