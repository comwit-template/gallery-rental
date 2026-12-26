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
  requested: { title: '대관 신청 접수', text: '대관 확정 전입니다. 운영자가 이용 목적과 일정을 검토한 뒤 전화나 문자로 확정 여부와 입금 방법을 안내합니다.' },
  confirmed: { title: '대관 확정', text: '설치일 오전 10시부터 입장할 수 있습니다.' },
  cancelled: { title: '대관 신청 취소', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '대관 이용 완료', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 신청한 배치를 도면으로 맨 위에 보여 준다. */
export function BookingCard({ booking: item, venue, rooms }: { booking: Booking; venue: Venue; rooms: Room[] }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const gone = item.status === 'cancelled'
  const head = sampleSite
    ? { title: gone ? '저장한 신청 취소' : '이 브라우저에 저장한 신청서', text: '운영자에게 전송하지 않았습니다. 실제 대관 접수·확정이나 결제는 없습니다.' }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const { start, end } = heldRange(item)
  const days = openDays(item)
  const rows = [
    ['신청번호', item.code],
    ['방', item.roomName],
    ['행사 기간', `${dayLabel(item.from)}${days > 1 ? ` – ${dayLabel(item.to)}` : ''}, ${days}일`],
    ...(item.setup ? [['설치일', `${dayLabel(start)}부터 ${item.setup}일`]] : []),
    ...(item.teardown ? [['철수일', `${dayLabel(addDays(end, -1))}까지 ${item.teardown}일`]] : []),
    ['신청자', `${item.name}, ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청 사항', item.memo]] : []),
    ['주소', venue.location.address],
  ]
  const sheet = { plan: venue.plan, rooms, picked: item.roomIds, pieces: venue.pieces, layout: item.layout, label: `${item.roomName}에 집기 ${item.layout.length}개를 놓은 도면` }
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-16 md:pt-12 md:pb-28 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
        <p className={cn('draft mt-8 text-[3rem] leading-none tracking-[-0.02em] md:text-[5.5rem]', gone && 'text-muted-foreground line-through decoration-1')}><DraftDay day={item.from} />{days > 1 ? <> – <DraftDay day={item.to} /></> : null}</p>
        <div className={cn('mt-8', gone && 'opacity-40')}>
          <PlanSheet {...sheet} className="hidden w-full md:block" />
          <PlanSheet {...sheet} upright className="w-full md:hidden" />
        </div>
        <Rows wide rows={rows} className="mt-10" />
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 bg-transparent px-5" onClick={() => booking.actions.show(null)}>다른 신청 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{sampleSite ? '저장한 신청 취소' : '신청 취소'}</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다른 날짜 선택</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">날짜를 바꾸거나 취소하려면 <a href={`tel:${venue.contact.phone}`} className="tabular-nums underline underline-offset-4">{venue.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start lg:sticky lg:top-32">
        <QuoteLines lines={item.lines} total={item.total} />
        <h2 className="mt-12 text-title-md font-medium">공간 이용 수칙</h2>
        <Rows wide rows={venue.guides.map(({ title, text }) => [title, text])} className="mt-3 [&>div]:sm:grid-cols-1" />
      </aside>
    </div>
  )
}
