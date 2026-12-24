'use client'

import { useState } from 'react'
import { PhoneIcon } from '@comwit/ui/icons'
import { addDays, dayLabel, heldRange, openDays } from '@/lib/booking'
import { PlanSheet } from '@/lib/components/floor-plan'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import { countPieces, STATUS_MOVES, won, type BookingStatus } from '@/lib/venue'
import { useAdminBooking, type AdminBooking } from '@/services/admin/state/booking'
import { useAdminRoom } from '@/services/admin/state/room'
import { useAdminVenue } from '@/services/admin/state/venue'
import { StatusChip } from './status-chip'

/** 지금 상태에서 다음 상태로 가는 단추의 말 */
const MOVE: Record<BookingStatus, Partial<Record<BookingStatus, string>>> = {
  requested: { confirmed: '대관 확정', cancelled: '신청 거절' },
  confirmed: { done: '이용 완료', cancelled: '대관 취소' },
  done: { confirmed: '확정으로 되돌리기' },
  cancelled: { requested: '신청으로 되살리기' },
}

export function BookingSheet() {
  const booking = useAdminBooking((state) => ({ openId: state.openId, detail: state.openId ? state.detail.load(state.openId) : null, actions: state.actions }))
  const item = booking.detail?.data
  return (
    <Sheet open={booking.openId !== null} onOpenChange={(open) => !open && booking.actions.open(null)}>
      <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-card p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="flex items-center gap-3 text-title-lg">{item ? <>{item.name} <StatusChip status={item.status} /></> : '대관 신청'}</SheetTitle>
          <SheetDescription className="text-label tabular-nums">{item ? `신청번호 ${item.code}` : '신청 내용'}</SheetDescription>
        </SheetHeader>
        {item ? <BookingDetail key={item.id} item={item as AdminBooking} /> : booking.detail?.isError ? <p role="alert" className="p-6 text-destructive">{booking.detail.error}</p> : <Skeleton className="m-6 h-80" />}
      </SheetContent>
    </Sheet>
  )
}

function BookingDetail({ item }: { item: AdminBooking }) {
  const booking = useAdminBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const [note, setNote] = useState(item.note)
  const { start, end } = heldRange(item)
  const rows = [
    ['방', item.roomName],
    ['여는 날', `${dayLabel(item.from)}${item.to === item.from ? '' : ` – ${dayLabel(item.to)}`}\n${openDays(item)}일`],
    ...(item.setup ? [['설치', `${dayLabel(start)}부터 ${item.setup}일`]] : []),
    ...(item.teardown ? [['철수', `${dayLabel(addDays(end, -1))}까지 ${item.teardown}일`]] : []),
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['신청한 때', item.createdLabel],
  ]
  return (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        <Button asChild variant="outline" className="h-11 w-full bg-card">
          <a href={`tel:${item.phone}`}><PhoneIcon /> {item.phone}</a>
        </Button>
        {item.layout.length ? <Layout item={item} /> : null}
        <dl className="divide-y divide-border border-y border-border text-label">
          {rows.map(([name, value], index) => (
            <div key={`${name}${index}`} className="flex justify-between gap-6 py-3">
              <dt className="shrink-0 text-muted-foreground">{name}</dt>
              <dd className="text-right whitespace-pre-line tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <dl className="divide-y divide-border border-y border-border text-label">
          {item.lines.map(({ label, detail, amount }) => (
            <div key={label} className="flex justify-between gap-6 py-3">
              <dt>{label}<span className="block text-caption text-muted-foreground tabular-nums">{detail}</span></dt>
              <dd className="shrink-0 tabular-nums">{won(amount)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-6 py-3 text-body font-semibold"><dt>총액</dt><dd className="tabular-nums">{won(item.total)}</dd></div>
        </dl>
        <div className="space-y-2">
          <TextField label="운영자만 보는 메모">
            <Textarea value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} className="min-h-20 bg-card" />
          </TextField>
          {note.trim() !== item.note ? <Button type="button" variant="outline" className="h-10 bg-card" disabled={booking.busy} onClick={() => booking.actions.setNote(item.id, note)}>메모 저장</Button> : null}
        </div>
        {item.status === 'cancelled' || item.status === 'done' ? (
          <Button type="button" variant="ghost" className="h-10 px-0 text-muted-foreground" disabled={booking.busy} onClick={() => booking.actions.remove(item.id)}>개인정보까지 완전히 지우기</Button>
        ) : null}
      </div>
      <div className="flex gap-2 border-t border-border px-6 py-4">
        {STATUS_MOVES[item.status].map((to, index) => (
          <Button key={to} type="button" variant={index === 0 && item.status !== 'done' && item.status !== 'cancelled' ? 'default' : 'outline'} disabled={booking.busy} className="h-12 flex-1" onClick={() => booking.actions.setStatus(item, to)}>
            {MOVE[item.status][to]}
          </Button>
        ))}
      </div>
    </>
  )
}

/** 신청한 배치. 설치 전날 이 도면대로 집기를 가져다 둔다. */
function Layout({ item }: { item: AdminBooking }) {
  const venue = useAdminVenue((state) => ({ content: state.content.load() }))
  const room = useAdminRoom((state) => ({ rooms: state.rooms.load() }))
  const info = venue.content.data?.venue
  if (!info || !room.rooms.data.length) return <Skeleton className="h-52 w-full" />
  const counts = countPieces(item.layout)
  return (
    <div>
      <PlanSheet plan={info.plan} rooms={room.rooms.data} picked={item.roomIds} pieces={info.pieces} layout={item.layout} label="신청한 집기 배치" className="w-full" />
      <p className="mt-3 text-label text-soft-foreground">{info.pieces.filter(({ id }) => counts[id]).map(({ id, name }) => `${name} ${counts[id]}개`).join(', ')}</p>
    </div>
  )
}
