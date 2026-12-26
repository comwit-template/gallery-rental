'use client'

import Link from 'next/link'
import { WEEKDAYS } from '@/lib/booking'
import { PlanSheet } from '@/lib/components/floor-plan'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { won, type Room, type Venue } from '@/lib/venue'
import { bigButton, container, pageTitle, Photo, Rows, textLink } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

export default function Rooms() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data) return null
  const { venue: info, rooms } = venue.view.data
  const metre = (value: number) => `${(value / 100).toLocaleString('ko-KR')}m`
  return (
    <div className="pt-8 pb-16 md:pt-14 md:pb-28">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h1 className={pageTitle}>방 {rooms.length}개, 한 층</h1>
          <p className="text-body text-soft-foreground">한 방부터 층 전체까지 대관할 수 있습니다. 도면 한 칸은 1m입니다.</p>
        </div>
        <div className="mt-6 md:mt-10">
          <PlanSheet plan={info.plan} rooms={rooms} pieces={[]} layout={[]} label={`${info.koreanName} 1층 도면. 가로 ${metre(info.plan.width)}, 세로 ${metre(info.plan.depth)}`} className="hidden w-full md:block" />
          <PlanSheet plan={info.plan} rooms={rooms} pieces={[]} layout={[]} upright label={`${info.koreanName} 1층 도면. 길 쪽 문이 위예요`} className="w-full md:hidden" />
        </div>
      </div>
      {rooms.map((room, index) => <RoomSection key={room.id} venue={info} room={room} flip={index % 2 === 1} />)}
      <section className={cn(container, 'grid gap-6 pt-24 md:grid-cols-12 md:gap-10 md:pt-40')}>
        <h2 className="text-title-lg font-light md:col-span-4">공간 이용 수칙</h2>
        <Rows wide rows={info.guides.map(({ title, text }) => [title, text])} className="md:col-span-8" />
      </section>
    </div>
  )
}

/** 요일마다의 하루 요금. 값이 같은 요일은 묶는다. */
function weekPrices(room: Room): string {
  const groups = new Map<string, number[]>()
  for (const day of [1, 2, 3, 4, 5, 6, 0]) {
    const { open, price } = room.rates[day]
    const key = open ? won(price) : '쉼'
    groups.set(key, [...(groups.get(key) ?? []), day])
  }
  return [...groups].map(([price, days]) => `${days.map((day) => WEEKDAYS[day]).join('')} ${price}`).join('\n')
}

function RoomSection({ venue, room, flip }: { venue: Venue; room: Room; flip: boolean }) {
  const rows = [
    ...room.specs.map(({ name, value }) => [name, value]),
    ['행사 기간', `${room.minDays}일부터 ${room.maxDays}일까지`],
    ['하루 요금', weekPrices(room)],
  ]
  const [first, ...rest] = room.photos
  return (
    <section id={room.slug} aria-label={room.name} className="scroll-mt-24 pt-24 md:pt-44">
      <div className={container}>
        <Photo image={first} alt={`비어 있는 ${room.name}`} sizes="100vw" className={cn('-mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none sm:mx-0 sm:w-full lg:w-5/6', flip && 'lg:ml-auto')} />
        <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <h2 className={pageTitle}>{room.name}</h2>
            <p className="mt-2 text-title-md font-light">{room.line}</p>
            <p className="mt-5 max-w-md text-body text-pretty text-soft-foreground">{room.text}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
              <Button asChild className={bigButton}><Link href={`/reserve?room=${room.slug}`}>{room.name} 날짜 고르기</Link></Button>
              {venue.pieces.length ? <Link href="/plan" className={textLink}>집기 배치하기</Link> : null}
            </div>
          </div>
          <Rows rows={rows} className="[&_dd]:whitespace-pre-line md:col-span-6" />
        </div>
        {rest.length ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {rest.map((image, index) => <li key={image.url}><Photo image={image} alt={`${room.name}, ${index + 2}번째 사진`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" /></li>)}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
