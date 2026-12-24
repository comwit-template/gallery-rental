'use client'

import { useMemo, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@comwit/ui/icons'
import {
  addDays, dayLabel, dayOn, monthDays, monthLabel, monthOf, monthsBetween, rentProblem, ROLE_NAMES, rolesOf, WEEKDAYS, weekday, type Day, type DayRole, type RentDay, type RentSpan,
} from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { opensOn, shortWon, STATE_NAMES, won, type RentView } from '@/lib/venue'
import { cn } from '@/lib/utils'

/**
 * 여는 첫날과 마지막 날을 차례로 누르면 앞뒤로 설치일과 철수일이 함께 칠해진다.
 * 첫날을 누르면 최소 일수가 바로 잡히고, 이어서 누른 날까지 늘어난다. 앞뒤 날까지 비어 있어야 누를 수 있다.
 */
export function RentCalendar({ view, today, span, ends, onChange }: { view: RentView; today: Day; span: RentSpan | null; ends: { setup: number; teardown: number }; onChange(range: { from: Day; to: Day }): void }) {
  const { days, rule, earliest } = view
  const last = days.at(-1)?.day ?? today
  const months = monthsBetween(today, last)
  const [shown, setShown] = useState(() => Math.max(0, months.indexOf(monthOf(span?.from ?? today))))
  /** 방금 첫날을 눌렀으면 다음에 누르는 날이 마지막 날이 된다. */
  const [extending, setExtending] = useState(false)
  const page = Math.min(shown, months.length - 1)
  const roles = useMemo(() => new Map(span ? rolesOf(span).map(({ day, role }) => [day, role]) : []), [span])

  const canEnd = (day: Day) => extending && span !== null && day > span.from && !rentProblem(rule, days, { ...span, to: day }, earliest)
  const canStart = (day: Day) => opensOn(view, day, ends)
  function pick(day: Day) {
    if (canEnd(day)) {
      setExtending(false)
      return onChange({ from: span!.from, to: day })
    }
    if (!canStart(day)) return
    setExtending(true)
    onChange({ from: day, to: addDays(day, rule.minDays - 1) })
  }

  /** 화살표로 하루씩, 위아래로 한 주씩 옮긴다. 누를 수 없는 날은 건너뛴다. */
  function move(event: React.KeyboardEvent<HTMLElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    const from = (event.target as HTMLElement).dataset.day
    if (!step || !from) return
    event.preventDefault()
    for (let day = addDays(from, step); day >= today && day <= last; day = addDays(day, step)) {
      const next = event.currentTarget.querySelector<HTMLButtonElement>(`button[data-day="${day}"]:not(:disabled)`)
      if (!next) continue
      if (!next.offsetParent) setShown(months.indexOf(monthOf(day)))
      requestAnimationFrame(() => next.focus())
      return
    }
  }

  return (
    <div onKeyDown={move} className="relative">
      <div className="absolute top-0 right-0 z-raised flex">
        <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === 0} onClick={() => setShown(page - 1)} aria-label="앞 달"><ChevronLeftIcon className="size-5" /></Button>
        <Button type="button" variant="ghost" className="size-11 p-0" disabled={page === months.length - 1} onClick={() => setShown(page + 1)} aria-label="다음 달"><ChevronRightIcon className="size-5" /></Button>
      </div>
      <div className="grid gap-x-10 gap-y-10 xl:grid-cols-2">
        {months.map((month, index) => (
          <section key={month} aria-label={monthLabel(month)} className={cn(index === page ? 'block' : index === page + 1 ? 'hidden xl:block' : 'hidden', index === page && page === months.length - 1 && months.length > 1 && 'xl:col-start-1')}>
            <h3 className="flex h-11 items-center text-title-md font-normal">{monthLabel(month)}</h3>
            <div aria-hidden="true" className="mt-1 grid grid-cols-7 pb-2 text-caption text-muted-foreground">
              {WEEKDAYS.map((name) => <span key={name} className="pl-2">{name}</span>)}
            </div>
            <div className="grid grid-cols-7 border-t border-l border-line-strong">
              {shownDays(month, today).map((day, position) => (
                <DayCell
                  key={day}
                  day={day}
                  column={position === 0 ? weekday(day) + 1 : undefined}
                  one={dayOn(days, day)}
                  past={day < today}
                  role={roles.get(day)}
                  enabled={canEnd(day) || canStart(day)}
                  onPick={pick}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

/** 이번 달은 이번 주부터 보여 준다. 다 지나간 주로 화면을 채우지 않는다. */
function shownDays(month: string, today: Day): Day[] {
  const sunday = addDays(today, -weekday(today))
  return monthDays(month).filter((day) => day >= sunday)
}

function DayCell({ day, column, one, past, role, enabled, onPick }: { day: Day; column?: number; one?: RentDay; past: boolean; role?: DayRole; enabled: boolean; onPick(day: Day): void }) {
  const open = one?.state === 'open'
  const taken = !past && one !== undefined && !open
  const note = past || !one ? '' : role ? (role === 'open' ? shortWon(one.price) : ROLE_NAMES[role]) : open ? shortWon(one.price) : one.state === 'closed' ? '쉼' : ''
  return (
    <button
      type="button"
      data-day={day}
      disabled={!enabled}
      aria-pressed={role === 'open'}
      onClick={() => onPick(day)}
      style={column ? { gridColumnStart: column } : undefined}
      aria-label={[dayLabel(day), role && ROLE_NAMES[role], past || !one ? '' : open ? `하루 ${won(one.price)}` : STATE_NAMES[one.state]].filter(Boolean).join(', ')}
      className={cn(
        'relative flex h-15 flex-col items-start justify-between border-r border-b border-line-strong p-1.5 text-left transition-colors duration-fast outline-none disabled:cursor-default sm:h-18 sm:p-2',
        focusRing,
        'focus-visible:z-raised',
        role === 'open' ? 'bg-primary text-primary-foreground' : role ? 'hatch-pencil' : taken ? 'hatch' : enabled ? 'hover:bg-card' : '',
      )}
    >
      <span className={cn('px-0.5 text-body leading-tight tabular-nums', role && role !== 'open' && 'bg-background', past && 'text-subtle-foreground/50', !role && !past && !enabled && 'text-subtle-foreground', taken && 'bg-background')}>{Number(day.slice(8))}</span>
      {note ? <span className={cn('px-0.5 text-[0.75rem] leading-4 whitespace-nowrap tabular-nums', role && role !== 'open' ? 'bg-background font-medium text-pencil' : role ? '' : taken ? 'bg-background text-muted-foreground' : enabled ? 'text-soft-foreground' : 'text-subtle-foreground')}>{note}</span> : null}
    </button>
  )
}
