import { addDays, canOpen, joinRooms, nearestOpen, strictest, type Day, type RentDay, type RentRule } from '@/lib/booking'
import type { RentCalendar, Room, Venue } from './types'

/** 달력 칸에 적는 말. 첫 화면의 현황표와 신청 달력이 같은 말을 쓴다. */
export const STATE_NAMES: Record<RentDay['state'], string> = { open: '비어 있음', booked: '예약됨', closed: '쉬는 날' }

/** 고른 방을 한 달력으로 묶는다. 모든 방이 비어야 빈 날이다. */
export type RentView = { rule: RentRule; days: RentDay[]; earliest: Day }
export function rentView(venue: Venue, calendar: RentCalendar, rooms: Room[]): RentView {
  return {
    rule: strictest(rooms),
    days: joinRooms(rooms.map(({ id }) => calendar.rooms[id] ?? [])),
    earliest: addDays(calendar.today, venue.booking.lead),
  }
}

/** 처음 보여 주는 설치일과 철수일. 하루씩이고, 받지 않는 곳이면 0 이다. */
export const usualEnds = ({ booking }: Venue) => ({ setup: Math.min(1, booking.maxSetup), teardown: Math.min(1, booking.maxTeardown) })

/** 문을 열 수 있는 가장 가까운 날과 그 방. 첫 화면의 날짜와 신청 달력이 같은 값을 쓴다. */
export function nearestRoom(venue: Venue, calendar: RentCalendar, rooms: Room[]): { room: Room; day: Day } | null {
  const found = rooms.flatMap((room) => {
    const { rule, days, earliest } = rentView(venue, calendar, [room])
    const day = nearestOpen(rule, days, usualEnds(venue), earliest)
    return day ? [{ room, day }] : []
  })
  return found.sort((a, b) => a.day.localeCompare(b.day))[0] ?? null
}

export const opensOn = ({ rule, days, earliest }: RentView, day: Day, ends: { setup: number; teardown: number }): boolean => canOpen(rule, days, day, ends, earliest)
/** 여는 요일 가운데 가장 낮은 하루 요금 */
export const fromPrice = (room: Pick<Room, 'rates'>): number => Math.min(...room.rates.filter(({ open }) => open).map(({ price }) => price))
