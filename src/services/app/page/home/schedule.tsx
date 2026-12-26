'use client'

import Link from 'next/link'
import { addDays, daysBetween, shortDay, weekday, type RentDay } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { nearestRoom, STATE_NAMES, type RentCalendar, type Room, type Venue } from '@/lib/venue'
import { container, DraftDay, sectionTitle, useRents } from '@/services/app/_components'

const SPAN = 42

/** 이어진 같은 상태를 한 구간으로 묶는다. */
function runsOf(days: RentDay[]): { state: RentDay['state']; from: number; length: number }[] {
  const runs: { state: RentDay['state']; from: number; length: number }[] = []
  days.forEach(({ state }, index) => {
    const last = runs.at(-1)
    if (last?.state === state) last.length += 1
    else runs.push({ state, from: index, length: 1 })
  })
  return runs
}

/** 공사 공정표처럼 방마다 한 줄, 하루가 한 칸이다. 빗금이 찬 날이고 비어 있는 곳이 빌릴 수 있는 날이다. */
export function Schedule({ venue, rooms }: { venue: Venue; rooms: Room[] }) {
  const { calendar, failed } = useRents()
  return (
    <section aria-label="방별 대관 일정" className={cn(container, 'pt-16 md:pt-24')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
        <h2 className={sectionTitle}>방별 대관 일정</h2>
        <p className="flex items-center gap-2 text-body text-soft-foreground"><span aria-hidden="true" className="hatch inline-block h-4 w-7 border border-foreground" /> 예약·휴무</p>
      </div>
      <p className="mt-3 text-label text-soft-foreground">방을 선택하면 설치·철수일과 최소 행사 기간을 반영한 첫 일정을 확인할 수 있습니다.</p>
      {failed ? <p role="alert" className="mt-6 text-body text-destructive">{failed}</p> : null}
      {calendar ? <Chart venue={venue} rooms={rooms} calendar={calendar} /> : failed ? null : <Skeleton className="mt-8 h-64 w-full" />}
    </section>
  )
}

function Chart({ venue, rooms, calendar }: { venue: Venue; rooms: Room[]; calendar: RentCalendar }) {
  const { today } = calendar
  const mondays = Array.from({ length: SPAN }, (_, index) => addDays(today, index)).filter((day) => weekday(day) === 1)
  const at = (index: number) => `${(index / SPAN) * 100}%`
  return (
    <div className="mt-8 md:mt-12">
      <div aria-hidden="true" className="relative ml-14 h-7 md:ml-28">
        {mondays.map((day, index) => {
          const from = daysBetween(today, day)
          return from > SPAN - 3 ? null : <span key={day} style={{ left: at(from) }} className={cn('draft absolute text-[1.125rem] leading-none md:text-[1.5rem]', index % 2 && 'max-md:hidden')}><DraftDay day={day} /></span>
        })}
      </div>
      <ul className="border-t-[3px] border-foreground md:border-t-4">
        {rooms.map((room) => {
          const days = (calendar.rooms[room.id] ?? []).slice(0, SPAN)
          const nearest = nearestRoom(venue, calendar, [room])
          return (
            <li key={room.id} className="border-b border-foreground">
              <Link href={`/reserve?room=${room.slug}${nearest ? `&from=${nearest.day}` : ''}`} className={cn('group flex h-19 items-stretch md:h-26', focusRing)}>
                <span className="flex w-14 shrink-0 flex-col justify-center text-label group-hover:underline md:w-28 md:text-title-md md:font-light">{room.name}</span>
                <span className="relative flex-1">
                  {mondays.map((day) => <span key={day} aria-hidden="true" style={{ left: at(daysBetween(today, day)) }} className="absolute inset-y-0 w-px bg-line-strong/60" />)}
                  {runsOf(days).map(({ state, from, length }) =>
                    state === 'open' ? null : (
                      <span key={from} style={{ left: at(from), width: at(length) }} className="hatch absolute inset-y-3 border border-foreground bg-background md:inset-y-4">
                        <span className="sr-only">{shortDay(addDays(today, from))}부터 {length}일 {STATE_NAMES[state]}</span>
                      </span>
                    ),
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
