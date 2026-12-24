'use server'

import { closureOn, dayLabel, daysFrom, kstToday } from '@/lib/booking'
import { venueSchema, questionsSchema } from '@/lib/venue'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, venueAction, readVenue } from '@/server/venue'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminVenueAPI } from '../types'

const _save: AdminVenueAPI['save'] = (content) =>
  venueAction(async () => {
    await requireAdmin()
    const [venue, questions] = [venueSchema.parse(content.venue), questionsSchema.parse(content.questions)]
    assertUploaded(venue)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readVenue(), bookingRepository.findUpcoming(kstToday())])
    const held = upcoming.flatMap(({ startsAt, endsAt }) => daysFrom(startsAt, endsAt))
    const lost = held.find((day) => !closureOn(before.closures, day) && closureOn(venue.closures, day))
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(venue)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
