'use client'

import { dayLabel, heldRange, addDays } from '@/lib/booking'
import { PlanSheet } from '@/lib/components/floor-plan'
import type { Question, Room, Venue } from '@/lib/venue'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, QuoteLines, Rows } from '@/services/app/_components'
import type { Person } from './person-step'
import type { Draft } from './use-draft'

export function ConfirmStep({ venue, rooms, draft, person, questions }: { venue: Venue; rooms: Room[]; draft: Draft; person: Person; questions: Question[] }) {
  const { picked, span, days, layout, price } = draft
  if (!span || !price) return null
  const { start, end } = heldRange(span)
  const sheet = { plan: venue.plan, rooms, picked: picked.map(({ id }) => id), pieces: venue.pieces, layout, label: `집기 ${layout.length}개를 놓은 도면` }
  const rows = [
    ['방', picked.map(({ name }) => name).join(', ')],
    ['여는 날', `${dayLabel(span.from)}${days > 1 ? ` – ${dayLabel(span.to)}` : ''}, ${days}일`],
    ...(span.setup ? [['설치', `${dayLabel(start)}부터 ${span.setup}일`]] : []),
    ...(span.teardown ? [['철수', `${dayLabel(addDays(end, -1))}까지 ${span.teardown}일`]] : []),
    ['신청자', [person.name, person.phone].filter(Boolean).join(', ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      {layout.length ? (
        <div className="mt-7">
          <PlanSheet {...sheet} className="hidden w-full md:block" />
          <PlanSheet {...sheet} upright className="w-full md:hidden" />
        </div>
      ) : null}
      <Rows wide rows={rows} className="mt-7" />
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      <h2 className="mt-10 text-title-md font-medium">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">신청은 아직 확정이 아니에요. 운영자가 쓰임과 날짜를 확인하고 전화나 문자로 확정과 입금 방법을 알려 드려요. 지금은 돈을 내지 않아요.</p>
      {venue.refunds.length ? (
        <>
          <h2 className="mt-8 text-title-md font-medium">취소하면</h2>
          <Rows rows={venue.refunds.map(({ when, back }) => [when, back])} className="mt-3 max-w-xl" />
        </>
      ) : null}
      {sampleSite ? <p className="mt-8 border border-foreground px-4 py-3 text-label">지금은 견본이라 신청해도 실제로 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
