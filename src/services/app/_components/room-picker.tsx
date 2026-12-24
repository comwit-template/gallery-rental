'use client'

import { planView, Walls } from '@/lib/components/floor-plan'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import type { Room, Venue } from '@/lib/venue'

/** 도면에서 방을 눌러 고른다. 여러 방을 함께 고를 수 있고 하나는 늘 남는다. */
export function RoomPicker({ venue, rooms, picked, onChange, className }: { venue: Venue; rooms: Room[]; picked: string[]; onChange(slugs: string[]): void; className?: string }) {
  const view = planView(venue.plan, false, 16)
  const toggle = (slug: string) => {
    const next = picked.includes(slug) ? picked.filter((one) => one !== slug) : rooms.map((room) => room.slug).filter((one) => one === slug || picked.includes(one))
    if (next.length) onChange(next)
  }
  return (
    <div role="group" aria-label="빌릴 방" className={cn('relative', className)} style={{ aspectRatio: `${view.box.width} / ${view.box.height}` }}>
      {rooms.map(({ id, slug, name, place }) => {
        const on = picked.includes(slug)
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => toggle(slug)} style={view.place(view.rect(place))} className={cn('absolute flex items-end p-2.5 text-left text-label transition-colors sm:p-3.5 sm:text-body', on ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary', focusRing, 'focus-visible:z-raised')}>
            {name}
          </button>
        )
      })}
      <svg viewBox={view.viewBox} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <Walls plan={{ ...venue.plan, columns: [] }} rooms={rooms} view={view} />
      </svg>
    </div>
  )
}
