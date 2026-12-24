import { addDays, buildDays, daysBetween, daysFrom, heldRange, kstToday, rolesOf, type Day } from '../../../src/lib/booking'
import { quote, type BookingStatus } from '../../../src/lib/venue'
import { sampleData, sampleRents } from '../../../src/lib/sample-venue'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminDay } from '../../../src/services/admin/api/calendar'
import type { AdminVenueAPI } from '../../../src/services/admin/api/venue'
import type { AdminRoom } from '../../../src/services/admin/api/room'

type VenueContent = Awaited<ReturnType<AdminVenueAPI['find']>>

const NAMES = ['김서윤', '흐린오후', '박하린', '모래공방', '정우진', '한지안', '두번째선반', '윤가온', '강다온', '임세아', '조하율', '서이든']
const MEMOS = ['가벽을 하나 더 쓸 수 있을까요?', '', '', '설치하는 날 오전에 작품이 도착해요.', '', '']

/** 견본 예약 현황에 이름과 배치를 붙인 관리자 화면. 기간과 값은 손님 화면과 같은 규칙으로 정한다. */
function make() {
  const today = kstToday()
  const rooms: AdminRoom[] = sampleData.rooms.map(({ slug, ...room }) => ({ ...structuredClone(room), id: slug }))
  const { venue } = sampleData
  const bookings: AdminBooking[] = []
  const blocks: { roomId: string; day: Day; reason: string }[] = []
  rooms.forEach((room, index) => {
    const { x, y, width, depth } = room.place
    for (const { start, end, closed } of sampleRents(index, addDays(today, -20), addDays(today, 60))) {
      if (closed) {
        blocks.push(...daysFrom(start, end).map((day) => ({ roomId: room.id, day, reason: '벽 칠' })))
        continue
      }
      const count = bookings.length
      const span = { from: addDays(start, 1), to: addDays(end, -2), setup: 1, teardown: 1 }
      const use = venue.uses.items[count % venue.uses.items.length]
      const layout = use.layout.filter((one) => one.x > x && one.x < x + width && one.y > y && one.y < y + depth)
      const status: BookingStatus = end <= today ? 'done' : start > today && count % 2 ? 'requested' : 'confirmed'
      bookings.push({
        ...span,
        id: `b${count}`, code: `V${(count % 90) + 10}K-CNT${2 + (count % 8)}`, roomIds: [room.id], roomName: room.name, layout,
        ...quote(venue, [{ room: { ...room, slug: room.id }, days: buildDays(room.rates, venue.closures, new Map(), start, end) }], span, layout),
        name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
        answers: [{ label: '무엇으로 쓰세요?', value: use.name }],
        status, note: '', createdLabel: `${addDays(start < today ? start : today, -2 - (count % 9)).replaceAll('-', '. ')}. 14:2${count % 10}`,
      })
    }
  })
  const content: VenueContent = structuredClone({ venue, questions: sampleData.questions })
  return { today, rooms, blocks, bookings, venue: content, prices: new Map<string, number>() }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function daysOf(room: AdminRoom, from: Day, to: Day): AdminDay[] {
  const rents = data.bookings.filter((item) => item.roomIds.includes(room.id) && item.status !== 'cancelled')
  const list = buildDays(room.rates, data.venue.venue.closures, new Map(), from, to)
  return list.map((one) => {
    const rent = rents.find((item) => one.day >= heldRange(item).start && daysBetween(one.day, heldRange(item).end) > 0)
    const blocked = data.blocks.find((block) => block.roomId === room.id && block.day === one.day)
    const price = data.prices.get(`${room.id} ${one.day}`)
    return {
      ...one,
      price: price ?? one.price,
      state: rent ? 'booked' : blocked ? 'closed' : one.state,
      special: price !== undefined,
      blocked: rent || !blocked ? null : blocked.reason,
      booking: rent ? { id: rent.id, name: rent.name, status: rent.status, role: rolesOf(rent).find(({ day }) => day === one.day)!.role } : null,
    }
  })
}
