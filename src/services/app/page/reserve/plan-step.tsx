'use client'

import { Chip } from '@/lib/components/ui/chip'
import type { RentCalendar, Room, Venue } from '@/lib/venue'
import { pageTitle, PlanTool, presetFor } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function PlanStep({ venue, rooms, calendar, draft }: { venue: Venue; rooms: Room[]; calendar: RentCalendar | null; draft: Draft }) {
  const { picked, span, layout, trouble, go } = draft
  const presets = venue.uses.items.map(({ name, layout: ready }) => ({ name, layout: presetFor(venue, picked, ready) })).filter((one) => one.layout.length)
  return (
    <>
      <h1 className={pageTitle}>집기 선택과 배치</h1>
      <p className="mt-2 text-body text-soft-foreground">선택한 위치에 집기를 미리 배치해 드립니다. 집기 없이도 대관할 수 있습니다.</p>
      {presets.length ? (
        <div role="group" aria-label="준비한 배치" className="mt-5 flex flex-wrap gap-2">
          {presets.map((one) => <Chip key={one.name} variant="outline" onClick={() => go({ plan: one.layout })} className="h-11 bg-transparent px-4">{one.name}</Chip>)}
        </div>
      ) : null}
      <div className="mt-6"><PlanTool venue={venue} rooms={rooms} picked={picked} layout={layout} onChange={(plan) => go({ plan })} used={calendar?.pieces} span={span} /></div>
      {trouble ? <p role="alert" className="mt-4 text-body text-destructive">{trouble}</p> : null}
    </>
  )
}
