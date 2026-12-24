'use client'

import Link from 'next/link'
import { addDays, dayLabel, heldRange, openDays } from '@/lib/booking'
import { PlanSheet } from '@/lib/components/floor-plan'
import { Button } from '@/lib/components/ui/button'
import type { Booking, Room, Venue } from '@/lib/venue'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, DraftDay, pageTitle, QuoteLines, Rows } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '아직 확정이 아니에요. 운영자가 확인하고 적어 주신 번호로 확정과 입금 방법을 알려 드려요.' },
  confirmed: { title: '대관이 확정됐어요', text: '설치하는 날 아침 10시부터 들어오실 수 있어요.' },
  cancelled: { title: '취소한 신청이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '대관을 마쳤어요', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 신청한 배치를 도면으로 맨 위에 보여 준다. */
export function BookingCard({ booking: item, venue, rooms }: { booking: Booking; venue: Venue; rooms: Room[] }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const gone = item.status === 'cancelled'
  const live = item.status === 'requested' || item.status === 'confirmed'
  const { start, end } = heldRange(item)
  const days = openDays(item)
  const rows = [
    ['신청번호', item.code],
    ['방', item.roomName],
    ['여는 날', `${dayLabel(item.from)}${days > 1 ? ` – ${dayLabel(item.to)}` : ''}, ${days}일`],
    ...(item.setup ? [['설치', `${dayLabel(start)}부터 ${item.setup}일`]] : []),
    ...(item.teardown ? [['철수', `${dayLabel(addDays(end, -1))}까지 ${item.teardown}일`]] : []),
    ['신청자', `${item.name}, ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', venue.location.address],
  ]
  const sheet = { plan: venue.plan, rooms, picked: item.roomIds, pieces: venue.pieces, layout: item.layout, label: `${item.roomName}에 집기 ${item.layout.length}개를 놓은 도면` }
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-16 md:pt-12 md:pb-28 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
        <p className={cn('draft mt-8 text-[3rem] leading-none tracking-[-0.02em] md:text-[5.5rem]', gone && 'text-muted-foreground line-through decoration-1')}><DraftDay day={item.from} />{days > 1 ? <> – <DraftDay day={item.to} /></> : null}</p>
        {sampleSite ? <p className="mt-6 border border-foreground px-4 py-3 text-label">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
        <div className={cn('mt-8', gone && 'opacity-40')}>
          <PlanSheet {...sheet} className="hidden w-full md:block" />
          <PlanSheet {...sheet} upright className="w-full md:hidden" />
        </div>
        <Rows wide rows={rows} className="mt-10" />
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 bg-transparent px-5" onClick={() => booking.actions.show(null)}>다른 신청 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 신청하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">날짜를 바꾸거나 취소하려면 <a href={`tel:${venue.contact.phone}`} className="tabular-nums underline underline-offset-4">{venue.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start lg:sticky lg:top-32">
        <QuoteLines lines={item.lines} total={item.total} />
        <h2 className="mt-12 text-title-md font-medium">쓰시기 전에</h2>
        <Rows wide rows={venue.guides.map(({ title, text }) => [title, text])} className="mt-3 [&>div]:sm:grid-cols-1" />
      </aside>
    </div>
  )
}
