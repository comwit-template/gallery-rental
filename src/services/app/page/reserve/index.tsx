'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { phoneSchema, readAnswers, type VenueView } from '@/lib/venue'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, useRents } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useVenue } from '@/services/app/state/venue'
import { ConfirmStep } from './confirm-step'
import { DaysStep } from './days-step'
import { NextBar } from './next-bar'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { PlanStep } from './plan-step'
import { Steps } from './steps'
import { Summary } from './summary'
import { STEPS, useDraft } from './use-draft'

export default function Reserve() {
  const venue = useVenue((state) => ({ view: state.view.suspend() }))
  return venue.view.data?.rooms.length ? <ReserveSteps view={venue.view.data as VenueView} /> : null
}

/** 방과 날짜 → 도면 → 신청자 → 확인. 고른 것은 주소에, 신청자 정보는 이 화면에만 둔다. */
function ReserveSteps({ view }: { view: VenueView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useRents()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const { picked, span, layout, trouble, price, step, go } = draft

  function checkPerson(): boolean {
    const phone = phoneSchema.safeParse(person.phone)
    const read = readAnswers(view.questions, person.answers)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phone.success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : sampleSite ? '저장에 동의해 주세요.' : '개인정보 수집·이용에 동의해 주세요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function next() {
    if (step === 'person' && !checkPerson()) return
    if (step !== 'confirm') return go({ step: STEPS[STEPS.indexOf(step) + 1] }, 'push')
    if (!span || !price) return
    // 새로 고치면 신청자 정보만 비므로 그 단계로 돌려보낸다.
    if (!person.agreed || !checkPerson()) return go({ step: 'person' }, 'push')
    const sent = await booking.actions.request({ ...person, roomIds: picked.map(({ id }) => id), ...span, layout, total: price.total, agreed: true })
    if (sent) router.push('/booking')
  }

  const bar = { step, ready: span !== null && !(step === 'plan' && trouble), busy: booking.busy, draft, onNext: next }
  return (
    <div className={cn(container, 'pt-5 pb-36 md:pt-6 lg:pb-28')}>
      <Steps draft={draft} />
      <div className="mt-5 grid gap-10 md:mt-8 lg:grid-cols-[1fr_20rem] lg:gap-14 xl:grid-cols-[1fr_22rem] xl:gap-20">
        <div className="min-w-0">
          {failed ? <p role="alert" className="mb-5 text-body text-destructive">{failed}</p> : null}
          {step === 'days' ? <DaysStep venue={view.venue} rooms={view.rooms} calendar={calendar} draft={draft} /> : null}
          {step === 'plan' ? <PlanStep venue={view.venue} rooms={view.rooms} calendar={calendar} draft={draft} /> : null}
          {step === 'person' ? (
            <PersonStep
              person={person}
              questions={view.questions}
              errors={errors}
              onChange={(change) => {
                setErrors({})
                setPerson((now) => ({ ...now, ...change }))
              }}
            />
          ) : null}
          {step === 'confirm' ? <ConfirmStep venue={view.venue} rooms={view.rooms} draft={draft} person={person} questions={view.questions} /> : null}
        </div>
        <Summary {...bar} />
      </div>
      <NextBar {...bar} />
    </div>
  )
}
