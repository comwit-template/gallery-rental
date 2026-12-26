'use client'

import { addDays, dayLabel, heldRange, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import type { RentCalendar as Calendar, Room, Venue } from '@/lib/venue'
import { josa } from '@/lib/utils/josa'
import { DraftDay, pageTitle, RentCalendar, RoomPicker, Stepper } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 방 → 설치일과 철수일 → 여는 첫날과 마지막 날 */
export function DaysStep({ venue, rooms, calendar, draft }: { venue: Venue; rooms: Room[]; calendar: Calendar | null; draft: Draft }) {
  const { picked, ends, view, span, days, problem, go } = draft
  const { maxSetup, maxTeardown } = venue.booking
  const names = picked.map(({ name }) => name).join(', ')
  const { minDays } = view?.rule ?? picked[0]
  return (
    <>
      <h1 className={pageTitle}>대관 공간과 행사 기간</h1>
      <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <RoomPicker venue={venue} rooms={rooms} picked={picked.map(({ slug }) => slug)} onChange={(room) => go({ room })} className="w-full max-w-xl" />
          <p className="mt-2 text-label text-muted-foreground">{josa(names, '은', '는')} 설치·철수일을 제외하고 최소 {minDays}일부터 대관할 수 있습니다. 여러 방을 함께 선택할 수 있습니다.</p>
        </div>
        {maxSetup || maxTeardown ? (
          <div className="flex gap-3 md:flex-col">
            {maxSetup ? <EndDays name="설치" value={ends.setup} max={maxSetup} onChange={(setup) => go({ setup })} /> : null}
            {maxTeardown ? <EndDays name="철수" value={ends.teardown} max={maxTeardown} onChange={(teardown) => go({ teardown })} /> : null}
          </div>
        ) : null}
      </div>
      {problem ? <p role="alert" className="mt-6 text-body text-destructive">{problem}</p> : null}
      <div className="mt-10">
        {view && calendar ? <RentCalendar key={names} view={view} today={calendar.today} span={span} ends={ends} onChange={go} /> : <Skeleton className="h-[30rem] w-full" />}
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-label text-muted-foreground">
        <Key className="bg-primary" name="행사 기간" />
        {ends.setup || ends.teardown ? <Key className="hatch-pencil border border-pencil" name="설치와 철수" /> : null}
        <Key className="hatch border border-line-strong" name="예약·휴무" />
      </p>
      <div aria-live="polite" className="mt-8 border-t border-foreground pt-6">
        {span ? (
          <>
            <p className="draft text-[2.25rem] leading-none tracking-[-0.02em] sm:text-[3.25rem]"><DraftDay day={span.from} />{days > 1 ? <><span className="px-2">–</span><DraftDay day={span.to} /></> : null}</p>
            <p className="mt-3 text-body text-pretty text-soft-foreground">
              행사 기간은 {span.from === span.to ? `${dayLabel(span.from)} 하루` : `${dayLabel(span.from)}부터 ${dayLabel(span.to)}까지 ${days}일`}입니다. {heldText(span)}
            </p>
          </>
        ) : <p className="text-body text-muted-foreground">행사 시작일을 고르면 최소 행사 기간을 자동으로 선택합니다. 더 길게 이용하려면 종료일을 이어서 선택해 주세요.</p>}
      </div>
    </>
  )
}

function heldText(span: NonNullable<Draft['span']>): string {
  const { start, end } = heldRange(span)
  const label = (day: string) => `${shortDay(day)} ${WEEKDAYS[weekday(day)]}`
  if (!span.setup && !span.teardown) return '행사 기간 안에 설치와 철수를 마쳐 주세요.'
  return `전체 대관 기간은 ${label(start)}부터 ${label(addDays(end, -1))}까지입니다.`
}

const EndDays = ({ name, value, max, onChange }: { name: string; value: number; max: number; onChange(value: number): void }) => (
  <div className="flex-1">
    <p className="mb-1.5 text-label">{name}일</p>
    <Stepper label={`${name}일`} value={value} text={value ? `${value}일` : '없음'} canLess={value > 0} canMore={value < max} onLess={() => onChange(value - 1)} onMore={() => onChange(value + 1)} className="w-full bg-transparent" />
  </div>
)

const Key = ({ className, name }: { className: string; name: string }) => <span className="flex items-center gap-2"><span aria-hidden="true" className={`inline-block h-4 w-6 ${className}`} /> {name}</span>
