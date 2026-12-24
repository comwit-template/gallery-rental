'use client'

import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { STEP_NAMES, STEPS, type Draft } from './use-draft'

/** 지금 어디인지 보여 주고, 지나온 단계로 돌아간다. */
export function Steps({ draft }: { draft: Draft }) {
  const now = STEPS.indexOf(draft.step)
  return (
    <nav aria-label="신청 단계">
      <ol className="flex gap-6">
        {STEPS.map((step, index) => (
          <li key={step}>
            <Button
              type="button"
              variant="plain"
              size="none"
              disabled={index >= now}
              aria-current={index === now ? 'step' : undefined}
              onClick={() => draft.go({ step }, 'push')}
              className={cn('h-11 text-label disabled:opacity-100', index === now ? 'font-semibold underline decoration-1 underline-offset-8' : index < now ? '' : 'text-subtle-foreground')}
            >
              {STEP_NAMES[step]}
            </Button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
