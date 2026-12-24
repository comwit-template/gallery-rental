'use client'

import { useVenue } from '@/services/app/state/venue'
import { Hero } from './hero'
import { Schedule } from './schedule'
import { Street } from './street'
import { TryPlan } from './try-plan'
import { Uses } from './uses'

/** 도면으로 들어와, 방을 채워 보고, 빈 날을 고르고, 길로 나간다. */
export default function Home() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data?.rooms.length) return null
  const { venue: info, rooms } = venue.view.data
  return (
    <>
      <Hero venue={info} rooms={rooms} />
      {info.uses.items.length ? <Uses venue={info} /> : null}
      {info.pieces.length ? <TryPlan venue={info} rooms={rooms} /> : null}
      <Schedule venue={info} rooms={rooms} />
      <Street venue={info} />
    </>
  )
}
