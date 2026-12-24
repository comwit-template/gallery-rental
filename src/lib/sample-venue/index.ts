import { bookableUntil, buildDays, daysFrom, formatPhone, heldRange, kstToday, rentProblem, type Day } from '@/lib/booking'
import { kstDateTime } from '@/lib/kst'
import { bookingCode, bookingSchema, countPieces, layoutProblem, quote, readAnswers, readCode, rentView, type Booking, type RentCalendar, type Room } from '@/lib/venue'
import type { BookingAPI } from '@/services/app/api/booking'
import type { VenueAPI } from '@/services/app/api/venue'
import { questions, rooms as items, venue } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleTaken } from './occupancy'

const rooms: Room[] = items.filter(({ active }) => active).map(({ active: _active, ...room }) => ({ ...room, id: room.slug }))

/** 테스트, 스토리, `pnpm seed:venue` 가 함께 쓰는 견본 내용 */
export const sampleData = { venue, rooms: items, questions }

export const sampleVenueApi: VenueAPI = {
  find: async () => structuredClone({ venue, rooms, questions }),
}

/** 이 브라우저에서 신청한 것까지 넣은 견본 달력 */
export function sampleCalendar(now = new Date()): RentCalendar {
  const today = kstToday(now)
  const until = bookableUntil(today, venue.booking.months)
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const pieces: Record<Day, Record<string, number>> = {}
  for (const booking of mine) {
    const { start, end } = heldRange(booking)
    for (const day of daysFrom(start, end))
      for (const [id, count] of Object.entries(countPieces(booking.layout))) (pieces[day] ??= {})[id] = (pieces[day][id] ?? 0) + count
  }
  return {
    today,
    pieces,
    rooms: Object.fromEntries(
      rooms.map(({ id, rates }, index) => {
        const taken = sampleTaken(index, today, until)
        for (const booking of mine) {
          if (!booking.roomIds.includes(id)) continue
          const { start, end } = heldRange(booking)
          for (const day of daysFrom(start, end)) taken.set(day, 'booked')
        }
        return [id, buildDays(rates, venue.closures, taken, today, until)]
      }),
    ),
  }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { roomIds, from, to, setup, teardown, layout, answers, total, agreed: _agreed, ...person } = parsed.data
    const picked = rooms.filter(({ id }) => roomIds.includes(id))
    if (picked.length !== roomIds.length) throw new Error('지금은 빌려주지 않는 방이 있어요. 방을 다시 골라 주세요.')
    if (setup > venue.booking.maxSetup || teardown > venue.booking.maxTeardown) throw new Error('설치일과 철수일을 다시 골라 주세요.')
    const calendar = sampleCalendar()
    const span = { from, to, setup, teardown }
    const view = rentView(venue, calendar, picked)
    const problem = rentProblem(view.rule, view.days, span, view.earliest) ?? layoutProblem(venue, picked, layout, calendar.pieces, span)
    if (problem) throw new Error(problem)
    const price = quote(venue, picked.map((room) => ({ room, days: calendar.rooms[room.id] })), span, layout)
    if (price.total !== total) throw new Error('그 사이 요금이 바뀌었어요. 화면을 새로 열어 총액을 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person,
      ...span,
      id: code,
      code,
      roomIds: picked.map(({ id }) => id),
      roomName: picked.map(({ name }) => name).join(', '),
      layout,
      answers: read.answers,
      lines: price.lines,
      total,
      status: 'requested',
      createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { sampleRents, sampleTaken } from './occupancy'
