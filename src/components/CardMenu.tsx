import { useEffect, useRef, useState } from 'react'

type CardMenuProps = {
  onEdit: () => void
  onDelete: () => void
}

export function CardMenu({ onEdit, onDelete }: CardMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Open passage menu"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-white/70 text-xl text-[var(--muted)]"
        onClick={(event) => {
          event.stopPropagation()
          setOpen((current) => !current)
        }}
      >
        ⋯
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-10 min-w-36 rounded-2xl border border-[var(--line)] bg-[var(--paper-strong)] p-2 shadow-[var(--shadow)]">
          <button
            type="button"
            className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-[rgba(191,90,54,0.08)]"
            onClick={(event) => {
              event.stopPropagation()
              setOpen(false)
              onEdit()
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="block w-full rounded-xl px-3 py-2 text-left text-sm text-[var(--accent-deep)] hover:bg-[rgba(191,90,54,0.08)]"
            onClick={(event) => {
              event.stopPropagation()
              setOpen(false)
              onDelete()
            }}
          >
            Delete
          </button>
        </div>
      ) : null}
    </div>
  )
}
