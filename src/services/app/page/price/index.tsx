'use client'

import Link from 'next/link'
import { WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { PER, quote, won, type Room, type Venue } from '@/lib/venue'
import { bigButton, container, pageTitle, QuoteLines, Rows, sectionTitle } from '@/services/app/_components'
import { useVenue } from '@/services/app/state/venue'

const WEEK = [1, 2, 3, 4, 5, 6, 0]

export default function PricePage() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  if (!venue.view.data?.rooms.length) return null
  const { venue: info, rooms } = venue.view.data
  const { setupPercent, teardownPercent, maxSetup, maxTeardown } = info.booking
  const ends = [
    ...(maxSetup ? [['설치일', setupPercent ? `해당일 요금의 ${setupPercent}%, ${maxSetup}일까지` : `요금 없음, ${maxSetup}일까지`]] : []),
    ...(maxTeardown ? [['철수일', teardownPercent ? `해당일 요금의 ${teardownPercent}%, ${maxTeardown}일까지` : `요금 없음, ${maxTeardown}일까지`]] : []),
    ...rooms.map((room) => [room.name, `행사 최소 ${room.minDays}일`]),
  ]
  return (
    <div className={cn(container, 'pt-8 pb-16 md:pt-14 md:pb-28')}>
      <h1 className={pageTitle}>하루 대관료 (원)</h1>
      {info.priceNote ? <p className="mt-2 text-body text-pretty text-soft-foreground">{info.priceNote}</p> : null}
      <WeekTable rooms={rooms} />
      <div className="grid gap-14 pt-20 md:grid-cols-2 md:gap-20 md:pt-36">
        <section>
          <h2 className={sectionTitle}>대관 기간과 요금</h2>
          <Rows rows={ends} className="mt-5" />
        </section>
        <Example venue={info} room={rooms.find(({ minDays }) => minDays > 1) ?? rooms[0]} />
      </div>
      <div className="grid gap-14 pt-20 md:grid-cols-2 md:gap-20 md:pt-36">
        <section>
          <h2 className={sectionTitle}>집기</h2>
          <Rows rows={info.pieces.map(({ name, price, per }) => [name, price ? `${won(price)}, ${PER[per]}` : '대관료에 포함'])} className="mt-5" />
        </section>
        <section>
          <h2 className={sectionTitle}>취소·환불 기준</h2>
          <Rows rows={info.refunds.map(({ when, back }) => [when, back])} className="mt-5" />
        </section>
      </div>
    </div>
  )
}

/** 넓은 화면은 요일이 가로, 휴대폰은 방이 가로다. */
function WeekTable({ rooms }: { rooms: Room[] }) {
  const cell = (room: Room, day: number) => (room.rates[day].open ? room.rates[day].price.toLocaleString('ko-KR') : '쉼')
  const head = 'pb-3 text-left text-label font-normal text-muted-foreground'
  return (
    <>
      <table className="mt-10 hidden w-full tabular-nums md:mt-14 md:table">
        <thead><tr className="border-b-4 border-foreground"><th className={head}><span className="sr-only">방</span></th>{WEEK.map((day) => <th key={day} scope="col" className={cn(head, 'text-right')}>{WEEKDAYS[day]}</th>)}</tr></thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id} className="border-b border-foreground">
              <th scope="row" className="py-7 text-left text-title-lg font-light">{room.name}</th>
              {WEEK.map((day) => <td key={day} className="text-right text-title-md font-light lg:text-title-lg">{cell(room, day)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <table className="mt-8 w-full tabular-nums md:hidden">
        <thead><tr className="border-b-[3px] border-foreground"><th className={head}><span className="sr-only">요일</span></th>{rooms.map((room) => <th key={room.id} scope="col" className={cn(head, 'text-right text-foreground')}>{room.name}</th>)}</tr></thead>
        <tbody>
          {WEEK.map((day) => (
            <tr key={day} className="border-b border-line-strong">
              <th scope="row" className="py-3 text-left text-body font-normal">{WEEKDAYS[day]}</th>
              {rooms.map((room) => <td key={room.id} className="text-right text-body">{cell(room, day)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

/** 미리 셈한 보기. 신청과 서버가 쓰는 `quote` 를 그대로 쓴다. */
function Example({ venue, room }: { venue: Venue; room: Room }) {
  // 2023-01-05 는 목요일이다. 목요일에 문을 열어 최소 일수만큼 쓰는 경우를 보여 준다.
  const span = { from: '2023-01-05', to: `2023-01-${String(4 + Math.min(20, room.minDays)).padStart(2, '0')}`, setup: Math.min(1, venue.booking.maxSetup), teardown: Math.min(1, venue.booking.maxTeardown) }
  const days = Array.from({ length: 31 }, (_, index) => {
    const day = `2023-01-${String(index + 1).padStart(2, '0')}`
    return { day, price: room.rates[(index + 0) % 7].price, state: 'open' as const }
  })
  const price = quote(venue, [{ room, days }], span, [])
  return (
    <section>
      <h2 className={sectionTitle}>{room.name} 목요일 시작 예시</h2>
      <QuoteLines {...price} className="mt-5" />
      <Button asChild className={cn(bigButton, 'mt-7 w-full')}><Link href={`/reserve?room=${room.slug}`}>날짜별 총액 확인하기</Link></Button>
    </section>
  )
}
