import type { PracticeStage } from '../types'

type PracticeDotsProps = {
  stage: PracticeStage
}

export function PracticeDots({ stage }: PracticeDotsProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      {[0, 1, 2, 3, 4].map((value) => (
        <span
          key={value}
          className={[
            'h-2.5 w-2.5 rounded-full transition-all',
            value === stage ? 'w-8 bg-[var(--accent)]' : 'bg-[rgba(34,24,20,0.15)]',
          ].join(' ')}
        />
      ))}
    </div>
  )
}
