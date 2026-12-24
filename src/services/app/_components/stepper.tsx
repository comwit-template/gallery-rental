'use client'

import { MinusIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'

/** 하나씩 늘리고 줄인다. 더 갈 수 없는 쪽은 눌리지 않는다. */
export function Stepper({ label, value, text, canLess, canMore, onLess, onMore, className }: { label: string; value: number; text: string; canLess: boolean; canMore: boolean; onLess(): void; onMore(): void; className?: string }) {
  return (
    <div role="group" aria-label={label} data-value={value} className={cn('inline-flex h-12 items-center border border-input bg-card', className)}>
      <Button type="button" variant="ghost" className="h-full w-12 shrink-0 p-0" disabled={!canLess} onClick={onLess} aria-label={`${label} 줄이기`}><MinusIcon /></Button>
      <span aria-live="polite" className="min-w-12 flex-1 px-1 text-center text-body font-medium whitespace-nowrap tabular-nums">{text}</span>
      <Button type="button" variant="ghost" className="h-full w-12 shrink-0 p-0" disabled={!canMore} onClick={onMore} aria-label={`${label} 늘리기`}><PlusIcon /></Button>
    </div>
  )
}
