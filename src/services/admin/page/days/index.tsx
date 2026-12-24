'use client'

import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import { addMonths, kstToday, monthDays, monthLabel, monthOf, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { shortWon } from '@/lib/venue'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard } from '@/services/admin/_components'
import { useAdminCalendar, type AdminDay } from '@/services/admin/state/calendar'
import { DayEditor } from './day-editor'

/** 날짜를 여러 개 고른 뒤 요금을 바꾸거나 막는다. 요일마다의 요금은 방에서 정한다. */
export default function AdminDays() {
  const [month, setMonth] = useState(() => monthOf(kstToday()))
  const [picked, setPicked] = useState<{ roomId: string | null; days: Day[] }>({ roomId: null, days: [] })
  const calendar = useAdminCalendar((state) => ({ days: state.days.load({ from: `${month}-01`, to: `${addMonths(month, 1)}-01` }) }))
  const { data, isError, error } = calendar.days
  const room = data?.rooms.find(({ id }) => id === picked.roomId) ?? data?.rooms[0]
  const move = (count: number) => {
    setMonth(addMonths(month, count))
    setPicked((now) => ({ ...now, days: [] }))
  }
  const toggle = (day: Day) => setPicked((now) => ({ ...now, days: now.days.includes(day) ? now.days.filter((other) => other !== day) : [...now.days, day].sort() }))
  const pickWhere = (match: (one: AdminDay) => boolean) =>
    setPicked((now) => ({ ...now, days: room!.days.filter((one) => one.day >= data!.today && match(one)).map(({ day }) => day) }))

  return (
    <AdminPage width="6xl">
      <AdminPageHeader title="요금과 막기" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data && room ? (
        <>
          <SegmentedControl aria-label="방" size="md" options={data.rooms.map(({ id, name, active }) => ({ value: id, label: active ? name : `${name} (숨김)` }))} value={room.id} onValueChange={(roomId) => setPicked({ roomId, days: [] })} />
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
            <section className={cn(adminCard, 'p-4 sm:p-6')}>
              <div className="flex items-center justify-between">
                <h2 className="text-title-lg">{monthLabel(month)}</h2>
                <div className="flex">
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(-1)} aria-label="앞 달"><ChevronLeftIcon className="size-5" /></Button>
                  <Button type="button" variant="ghost" className="size-11 p-0" onClick={() => move(1)} aria-label="다음 달"><ChevronRightIcon className="size-5" /></Button>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-7 pb-2 text-center text-caption text-muted-foreground">{WEEKDAYS.map((name) => <span key={name}>{name}</span>)}</div>
              <div className="grid grid-cols-7 gap-1" aria-busy={calendar.days.isFetching}>
                {monthDays(month).map((day, index) => {
                  const one = room.days[index]
                  return <DayCell key={day} one={one?.day === day ? one : undefined} day={day} past={day < data.today} on={picked.days.includes(day)} onToggle={toggle} />
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => pickWhere(({ day }) => [0, 6].includes(weekday(day)))}>토·일 고르기</Button>
                <Button type="button" variant="outline" className="h-10 bg-card" onClick={() => pickWhere(() => true)}>이 달 모두 고르기</Button>
                {picked.days.length ? <Button type="button" variant="ghost" className="h-10" onClick={() => setPicked((now) => ({ ...now, days: [] }))}>고른 날 비우기</Button> : null}
              </div>
            </section>
            <DayEditor key={`${room.id}${picked.days.join()}`} room={room} days={picked.days} onDone={() => setPicked((now) => ({ ...now, days: [] }))} />
          </div>
        </>
      ) : isError ? null : <Skeleton className="h-[34rem] w-full rounded-card" />}
    </AdminPage>
  )
}

function DayCell({ one, day, past, on, onToggle }: { one?: AdminDay; day: Day; past: boolean; on: boolean; onToggle(day: Day): void }) {
  const note = one?.booking ? one.booking.name : one?.blocked !== null && one?.blocked !== undefined ? one.blocked || '막음' : one?.state === 'closed' ? '쉬는 요일' : ''
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      disabled={past || !one}
      aria-pressed={on}
      onClick={() => onToggle(day)}
      style={day.endsWith('-01') ? { gridColumnStart: weekday(day) + 1 } : undefined}
      className={cn(
        'flex h-16 min-w-0 flex-col items-stretch justify-start gap-0 rounded-control p-1.5 text-left ring-1 ring-inset sm:h-20 sm:p-2.5',
        on ? 'bg-primary-surface ring-2 ring-primary' : 'ring-border hover:ring-input',
        !on && note && !one?.booking && 'bg-[repeating-linear-gradient(135deg,var(--surface-subtle)_0_5px,transparent_5px_10px)]',
        !on && one?.booking && 'bg-secondary',
      )}
    >
      <span className="flex items-center justify-between text-caption tabular-nums">
        {Number(day.slice(8))}
        {one?.special ? <span aria-label="따로 정한 요금" className="size-1.5 rounded-full bg-primary" /> : null}
      </span>
      <span className={cn('mt-auto truncate text-[0.75rem] font-semibold tabular-nums sm:text-label', note && 'text-muted-foreground line-through decoration-1')}>{one ? shortWon(one.price) : ''}</span>
      <span className="truncate text-[0.6875rem] text-muted-foreground sm:text-caption">{note}</span>
    </Button>
  )
}
