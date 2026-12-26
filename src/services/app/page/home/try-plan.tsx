'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { layoutParam, type Placed, type Room, type Venue } from '@/lib/venue'
import { bigButton, container, PlanTool, presetFor, sectionTitle } from '@/services/app/_components'

export function TryPlan({ venue, rooms }: { venue: Venue; rooms: Room[] }) {
  const [layout, setLayout] = useState<Placed[]>(() => presetFor(venue, rooms, venue.uses.items[1]?.layout ?? []))
  return (
    <section aria-label="도면에 집기 배치하기" className={cn(container, 'pt-24 md:pt-44')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
        <h2 className={sectionTitle}>도면에 집기 배치하기</h2>
        <p className="text-body text-soft-foreground">도면 한 칸은 1m입니다. 집기를 배치하면 신청서에서 수량과 요금까지 확인할 수 있습니다.</p>
      </div>
      <div className="mt-6 md:mt-10"><PlanTool venue={venue} rooms={rooms} picked={rooms} layout={layout} onChange={setLayout} /></div>
      {layout.length ? (
        <div className="rise mt-6 flex justify-end">
          <Button asChild className={cn(bigButton, 'max-sm:w-full')}><Link href={`/plan?plan=${layoutParam(layout)}`}>이 배치로 계속하기</Link></Button>
        </div>
      ) : null}
    </section>
  )
}
