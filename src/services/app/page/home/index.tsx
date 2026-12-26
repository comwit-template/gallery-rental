'use client'

import { useVenue } from '@/services/app/state/venue'
import { Hero } from './hero'
import { Schedule } from './schedule'
import { Street } from './street'
import { TryPlan } from './try-plan'
import { Uses } from './uses'

/** 방과 일정을 비교한 뒤 용도별 배치를 살펴본다. */
export default function Home() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data?.rooms.length) return null
  const { venue: info, rooms } = venue.view.data
  return (
    <>
      <Hero venue={info} rooms={rooms} />
      <Schedule venue={info} rooms={rooms} />
      {info.uses.items.length ? <Uses venue={info} /> : null}
      {info.pieces.length ? <TryPlan venue={info} rooms={rooms} /> : null}
      <Street venue={info} />
    </>
  )
}
