'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { shortWon, type RoomInput } from '@/lib/venue'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'
import { RoomForm } from './room-form'

const NO_IMAGE = { url: '', width: 1536, height: 1024 }
const blank = (): RoomInput => ({
  name: '', line: '', text: '', place: { x: 0, y: 0, width: 400, depth: 400 }, window: NO_IMAGE, mobileWindow: NO_IMAGE, photos: [],
  specs: ['면적', '천장 높이', '바닥 하중', '전기 용량'].map((name) => ({ name, value: '' })),
  minDays: 1, maxDays: 30, rates: Array.from({ length: 7 }, (_, day) => ({ day: String(day), open: true, price: 0 })), active: true,
})

export default function AdminRooms() {
  const room = useAdminRoom((state) => ({ rooms: state.rooms.load(), actions: state.actions }))
  const [editing, setEditing] = useState<{ id: string | null; room: RoomInput } | null>(null)
  const { data, isSuccess, isError, error } = room.rooms
  return (
    <AdminPage>
      <AdminPageHeader title="방과 요금" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, room: blank() })}><PlusIcon /> 방 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="space-y-4">
        {!isSuccess && !isError ? [0, 1].map((index) => <li key={index}><Skeleton className="h-52 w-full rounded-card" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const move = (to: number) => room.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'grid gap-5 p-4 sm:grid-cols-[14rem_1fr] sm:p-5', !item.active && 'bg-secondary')}>
              <img src={item.photos[0]?.thumb ?? item.photos[0]?.url} alt="" className="aspect-[3/2] w-full object-cover" />
              <div className="flex min-w-0 flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-title-lg font-normal">{item.name}{item.active ? null : <span className="ml-2 text-label text-muted-foreground">숨김</span>}</h2>
                    <p className="mt-0.5 text-body-sm text-soft-foreground">{item.line}</p>
                  </div>
                  <span className="flex shrink-0">
                    <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                    <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                  </span>
                </div>
                <dl className="grid grid-cols-7 border-y border-border py-3 text-center">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => <div key={day}><dt className="text-caption text-muted-foreground">{WEEKDAYS[day]}</dt><dd className="mt-0.5 text-label font-medium tabular-nums">{item.rates[day].open ? shortWon(item.rates[day].price) : '쉼'}</dd></div>)}
                </dl>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-label text-soft-foreground">여는 날 {item.minDays}일부터 {item.maxDays}일까지</p>
                  <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, room: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-3xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.room.name} 고치기` : '방 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <RoomForm key={editing.id} id={editing.id} initial={editing.room} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
