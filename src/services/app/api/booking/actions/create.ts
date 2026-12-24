'use server'

import { heldRange, rentProblem, type RentSpan } from '@/lib/booking'
import { bookingCode, bookingSchema, layoutProblem, quote, readAnswers, rentView, type RentCalendar } from '@/lib/venue'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, presentBooking, presentRoom, publicDays, readDays, readUsedPieces, readVenue, venueAction } from '@/server/venue'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  venueAction(async () => {
    const { roomIds, from, to, setup, teardown, layout, total, agreed: _agreed, answers, ...person } = bookingSchema.parse(request)
    const [venue, active, questions] = await Promise.all([readVenue(), resourceRepository.findAll({ active: true }), questionRepository.findAll()])
    // 방의 차례를 늘 같게 두어, 고른 순서와 상관없이 총액 내역이 화면과 같다.
    const rows = active.filter((row) => row.unit === 'day' && roomIds.includes(row.id))
    if (rows.length !== roomIds.length) throw new ActionError('지금은 빌려주지 않는 방이 있어요. 방을 다시 골라 주세요.')
    if (setup > venue.booking.maxSetup || teardown > venue.booking.maxTeardown) throw new ActionError('설치일과 철수일을 다시 골라 주세요.')

    const { today, until } = bookableRange(venue)
    const ids = rows.map(({ id }) => id)
    const [rates, days, pieces] = await Promise.all([resourceRepository.findRates(ids), readDays(venue, ids, today, until), readUsedPieces(today, until)])
    const rooms = rows.map((row) => presentRoom(row, rates.get(row.id)!))
    const calendar: RentCalendar = { today, pieces, rooms: Object.fromEntries(ids.map((id) => [id, publicDays(days.get(id)!)])) }

    const span: RentSpan = { from, to, setup, teardown }
    const view = rentView(venue, calendar, rooms)
    const problem = rentProblem(view.rule, view.days, span, view.earliest) ?? layoutProblem(venue, rooms, layout, pieces, span)
    if (problem) throw new ActionError(problem)
    // 총액은 손님이 보낸 값을 믿지 않고 다시 계산한다. 본 값과 다르면 받지 않는다.
    const price = quote(venue, rooms.map((room) => ({ room, days: calendar.rooms[room.id] })), span, layout)
    if (price.total !== total) throw new ActionError('그 사이 요금이 바뀌었어요. 화면을 새로 열어 총액을 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const { start, end } = heldRange(span)
    const id = await bookingRepository.create('day', {
      ...person,
      code: bookingCode(),
      resourceIds: JSON.stringify(ids),
      resourceNames: rooms.map(({ name }) => name).join(', '),
      startsAt: start,
      endsAt: end,
      setupDays: setup,
      teardownDays: teardown,
      layout: JSON.stringify(layout),
      answers: JSON.stringify(read.answers),
      lines: JSON.stringify(price.lines),
      total: price.total,
    })
    if (!id) throw new ActionError('방금 다른 분이 겹치는 날을 신청했어요. 날짜를 다시 골라 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
