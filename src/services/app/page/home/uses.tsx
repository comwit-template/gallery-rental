'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { layoutParam, type Venue } from '@/lib/venue'
import { container, textLink, UseStage } from '@/services/app/_components'

/** 이름을 누르면 같은 방에 놓인 것만 바뀐다. 다시 누르면 비운다. */
export function Uses({ venue }: { venue: Venue }) {
  const [at, setAt] = useState<number | null>(null)
  const { items } = venue.uses
  const current = at === null ? null : items[at]
  return (
    <section aria-label="쓰는 방법" className={cn(container, 'grid gap-8 pt-20 md:grid-cols-12 md:gap-10 md:pt-36')}>
      <UseStage uses={venue.uses} at={at} sizes="(min-width: 768px) 50vw, 100vw" className="md:col-span-6" />
      <div className="flex flex-col justify-between gap-8 md:col-span-6 md:pl-6 lg:pl-14">
        <p className="max-w-md text-title-md leading-relaxed font-light text-pretty lg:text-title-lg">{venue.hero.text}</p>
        <div>
          <ul className="border-t border-foreground">
            {items.map(({ name }, index) => (
              <li key={name} className="border-b border-line-strong">
                <Button type="button" variant="plain" size="none" aria-pressed={index === at} onClick={() => setAt(index === at ? null : index)} className={cn('flex h-auto w-full items-center justify-between rounded-none py-3 text-left text-[1.75rem] leading-tight font-light tracking-[-0.03em] transition-colors md:py-4 md:text-[2.75rem]', at !== null && index !== at && 'text-subtle-foreground hover:text-foreground', focusRing)}>
                  {name}
                  <span aria-hidden="true" className={cn('size-2.5 border border-foreground', index === at && 'bg-foreground')} />
                </Button>
              </li>
            ))}
          </ul>
          <div aria-live="polite" className="min-h-28 pt-5">
            {current ? (
              <div key={current.name} className="rise">
                <p className="max-w-md text-body text-pretty text-soft-foreground">{current.text}</p>
                {current.layout.length ? <Link href={`/plan?plan=${layoutParam(current.layout)}`} className={cn(textLink, 'mt-2')}>이 배치를 도면에서 보기</Link> : null}
              </div>
            ) : <p className="text-body text-soft-foreground">용도에 맞는 배치도를 골라 집기 위치와 수량을 조정할 수 있습니다.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
