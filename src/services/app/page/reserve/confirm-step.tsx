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
    ['행사 기간', `${dayLabel(span.from)}${days > 1 ? ` – ${dayLabel(span.to)}` : ''}, ${days}일`],
    ...(span.setup ? [['설치일', `${dayLabel(start)}부터 ${span.setup}일`]] : []),
    ...(span.teardown ? [['철수일', `${dayLabel(addDays(end, -1))}까지 ${span.teardown}일`]] : []),
    ['신청자', [person.name, person.phone].filter(Boolean).join(', ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청 사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내용 확인</h1>
      {sampleSite ? <p className="mt-3 border border-foreground px-4 py-3 text-label">이 브라우저에만 저장합니다. 운영자에게 전송하지 않으며 실제 대관 접수·확정이나 결제는 없습니다.</p> : null}
      {layout.length ? (
        <div className="mt-7">
          <PlanSheet {...sheet} className="hidden w-full md:block" />
          <PlanSheet {...sheet} upright className="w-full md:hidden" />
        </div>
      ) : null}
      <Rows wide rows={rows} className="mt-7" />
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      {!sampleSite ? (
        <>
          <h2 className="mt-10 text-title-md font-medium">대관 확정과 입금</h2>
          <p className="mt-2 text-body text-pretty text-soft-foreground">신청 시 결제는 없습니다. 운영자가 이용 목적과 일정을 검토한 뒤 전화나 문자로 대관 확정 여부와 입금 방법을 안내합니다.</p>
        </>
      ) : null}
      {venue.refunds.length ? (
        <>
          <h2 className="mt-8 text-title-md font-medium">취소·환불 기준</h2>
          <Rows rows={venue.refunds.map(({ when, back }) => [when, back])} className="mt-3 max-w-xl" />
        </>
      ) : null}
    </>
  )
}
