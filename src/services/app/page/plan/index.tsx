'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckIcon, CopyIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Chip } from '@/lib/components/ui/chip'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { layoutParam, readLayout, roomAt, type Placed, type VenueView } from '@/lib/venue'
import { bigButton, container, pageTitle, PlanTool, presetFor } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

export default function PlanPage() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  return venue.view.data?.rooms.length ? <Planner view={venue.view.data as VenueView} /> : null
}

/** 놓은 것은 주소에 둔다. 주소를 보내면 같은 배치가 열리고, 날짜 고르기로 그대로 이어진다. */
function Planner({ view: { venue, rooms } }: { view: VenueView }) {
  const params = useSearchParams()
  const [copied, setCopied] = useState(false)
  const layout = readLayout(rooms, venue.pieces, params.get('plan'))
  const change = (next: Placed[]) => {
    setCopied(false)
    window.history.replaceState(null, '', next.length ? `?plan=${layoutParam(next)}` : window.location.pathname)
  }
  const used = rooms.filter((room) => layout.some(({ x, y }) => roomAt([room], x, y)))
  const next = new URLSearchParams({ ...(used.length ? { room: used.map(({ slug }) => slug).join(',') } : {}), ...(layout.length ? { plan: layoutParam(layout) } : {}) })
  return (
    <div className={cn(container, 'pt-8 pb-16 md:pt-14 md:pb-28')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h1 className={pageTitle}>도면에 놓아 보기</h1>
          <p className="mt-2 text-body text-soft-foreground">한 칸이 1m예요. 누르거나 끌어서 놓고, 놓은 것은 끌어서 옮겨요.</p>
        </div>
        <div role="group" aria-label="준비한 배치" className="flex flex-wrap gap-2">
          {venue.uses.items.filter((use) => use.layout.length).map((use) => (
            <Chip key={use.name} variant="outline" onClick={() => change(presetFor(venue, rooms, use.layout))} className="h-11 bg-transparent px-4">{use.name}</Chip>
          ))}
        </div>
      </div>
      <div className="mt-6 md:mt-10"><PlanTool venue={venue} rooms={rooms} picked={rooms} layout={layout} onChange={change} /></div>
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className={cn(bigButton, 'bg-transparent max-sm:flex-1')}
          disabled={!layout.length}
          onClick={() =>
            navigator.clipboard.writeText(window.location.href).then(
              () => setCopied(true),
              () => toast.error('복사하지 못했어요. 주소창의 주소를 복사해 주세요.'),
            )
          }
        >
          {copied ? <CheckIcon /> : <CopyIcon />} {copied ? '복사했어요' : '주소 복사'}
        </Button>
        <Button asChild className={cn(bigButton, 'max-sm:flex-1')}><Link href={`/reserve${next.size ? `?${next}` : ''}`}>날짜 고르기</Link></Button>
      </div>
    </div>
  )
}
